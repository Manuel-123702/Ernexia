import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, getSellerPlan, isResponse } from '@/lib/auth/guards';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function PATCH(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const body = await req.json();
    const businessId = String(body.businessId || '');
    if (!businessId) {
      return NextResponse.json({ message: 'Business ID is required.' }, { status: 400 });
    }

    const present = await prisma.business.findUnique({ where: { id: businessId } });
    if (!present || present.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized business context.' }, { status: 403 });
    }

    if (body.categorySlug) {
      const category = await prisma.businessCategory.findUnique({
        where: { slug: String(body.categorySlug) },
      });
      if (!category) {
        return NextResponse.json({ message: 'Selected category is not available.' }, { status: 400 });
      }
    }

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim().slice(0, 160);
    if (body.description !== undefined) data.description = String(body.description).slice(0, 4000);
    if (body.city !== undefined) data.city = String(body.city).trim();
    if (body.locality !== undefined) data.locality = String(body.locality || '').slice(0, 160);
    if (body.address !== undefined) data.address = String(body.address || '').slice(0, 240);
    if (body.region !== undefined) data.region = String(body.region || '').slice(0, 120) || null;
    if (body.whatsappNumber !== undefined)
      data.whatsappNumber = String(body.whatsappNumber).trim();
    if (body.phone !== undefined) data.phone = String(body.phone || '').trim() || null;
    if (body.email !== undefined) data.email = String(body.email || '').trim() || null;
    if (body.website !== undefined) data.website = String(body.website || '').trim() || null;
    if (body.categorySlug !== undefined) data.categorySlug = String(body.categorySlug);
    if (body.businessType !== undefined)
      data.businessType = ['product', 'service', 'both'].includes(body.businessType)
        ? body.businessType
        : present.businessType;

    // A seller can pause or resume their own profile, never self-verify or self-approve.
    if (body.visibility === 'PAUSED') data.status = 'SUSPENDED';
    if (body.visibility === 'ACTIVE' && present.status === 'SUSPENDED') data.status = 'ACTIVE';

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    const business = await prisma.business.update({ where: { id: businessId }, data });

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: 'BUSINESS_UPDATED_BY_SELLER',
        targetType: 'BUSINESS',
        targetId: businessId,
        metadata: `Updated business '${business.name}'`,
      },
    });

    return NextResponse.json({ ok: true, business });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { businessId } = await req.json();
    if (!businessId) {
      return NextResponse.json({ message: 'Business ID is required.' }, { status: 400 });
    }

    const business = await prisma.business.findUnique({ where: { id: String(businessId) } });
    if (!business || business.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized business context.' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          actorId: seller.id,
          actorEmail: seller.email,
          action: 'BUSINESS_DELETED_BY_SELLER',
          targetType: 'BUSINESS',
          targetId: business.id,
          metadata: `Deleted business '${business.name}' (${business.slug}) and all its listings`,
        },
      });
      await tx.business.delete({ where: { id: business.id } });
    });

    return NextResponse.json({ ok: true, deletedId: business.id });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { name, city, categorySlug, whatsappNumber, businessType, description } = await req.json();

    if (!name || !city || !whatsappNumber) {
      return NextResponse.json({ message: 'Name, city, and WhatsApp are required.' }, { status: 400 });
    }

    const category = await prisma.businessCategory.findUnique({ where: { slug: categorySlug } });
    if (!category) {
      return NextResponse.json({ message: 'Selected category is not available.' }, { status: 400 });
    }

    // ---- Duplicate detection (same risk signals as registration) ----
    const normName = String(name).trim().toLowerCase();
    const normCity = String(city).trim().toLowerCase();
    const normWa = String(whatsappNumber).replace(/\D/g, '');
    const candidates = await prisma.business.findMany({
      where: {
        OR: [
          { name: { equals: String(name).trim(), mode: 'insensitive' } },
          { whatsappNumber: { contains: normWa.slice(-9) } },
        ],
      },
      select: { id: true, name: true, city: true, whatsappNumber: true },
      take: 20,
    });
    const duplicate = candidates.find(
      (c) =>
        c.name.trim().toLowerCase() === normName &&
        (c.city.trim().toLowerCase() === normCity ||
          c.whatsappNumber?.replace(/\D/g, '').slice(-9) === normWa.slice(-9)),
    );

    const { plan } = await getSellerPlan(seller.id);
    const maxBusinesses = plan?.maxBusinesses ?? 3;

    const baseSlug = slugify(name) || 'business';
    let slug = baseSlug;
    let i = 1;
    while (await prisma.business.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${++i}`;
    }

    // Atomic limit check + create inside a transaction.
    const business = await prisma.$transaction(async (tx) => {
      const count = await tx.business.count({ where: { ownerId: seller.id } });
      if (count >= maxBusinesses) {
        throw new Error(
          `ENTITLEMENT_LIMIT:Your plan allows up to ${maxBusinesses} businesses. Upgrade to add more.`,
        );
      }
      const created = await tx.business.create({
        data: {
          ownerId: seller.id,
          name: String(name).trim(),
          slug,
          categorySlug,
          businessType: ['product', 'service', 'both'].includes(businessType) ? businessType : 'both',
          description: String(description || '').slice(0, 1000),
          country: 'Cameroon',
          city: String(city).trim(),
          whatsappNumber: String(whatsappNumber).trim(),
          status: duplicate ? 'PENDING_REVIEW' : 'ACTIVE',
          possibleDuplicate: Boolean(duplicate),
          duplicateReason: duplicate
            ? `Possible match with an existing business named '${duplicate.name}' in '${duplicate.city}'.`
            : null,
        },
      });
      if (duplicate) {
        await tx.businessDuplicateReview.create({
          data: {
            businessId: created.id,
            matchedBusinessId: duplicate.id,
            confidenceScore: 0.8,
            duplicateSignals: 'name+city/phone similarity',
            status: 'PENDING',
          },
        });
      }
      await tx.auditLog.create({
        data: {
          actorId: seller.id,
          actorEmail: seller.email,
          action: 'BUSINESS_ADDED_BY_SELLER',
          targetType: 'BUSINESS',
          targetId: created.id,
          metadata: `Added business '${created.name}' in '${created.city}'`,
        },
      });
      return created;
    });

    const res = NextResponse.json({ ok: true, business });
    res.cookies.set('ernexia_active_biz', business.id, { path: '/' });
    return res;
  } catch (err: any) {
    if (err?.message?.startsWith('ENTITLEMENT_LIMIT:')) {
      return NextResponse.json({ message: err.message.replace('ENTITLEMENT_LIMIT:', '') }, { status: 403 });
    }
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
