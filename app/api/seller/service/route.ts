import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, getSellerPlan, assertBusinessOwnership, isResponse } from '@/lib/auth/guards';
import { uniqueListingSlug } from '@/lib/listings';
import { sanitizeImageUrl } from '@/lib/uploads';

export async function PATCH(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const body = await req.json();
    const serviceId = String(body.serviceId || body.id || '');
    if (!serviceId) {
      return NextResponse.json({ message: 'Service ID is required.' }, { status: 400 });
    }

    const existing = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { business: true },
    });
    if (!existing || existing.business.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized service context.' }, { status: 403 });
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = String(body.title).trim().slice(0, 160);
    if (body.description !== undefined) data.description = String(body.description).slice(0, 5000);
    if (body.startingPrice !== undefined) {
      const numeric =
        body.startingPrice === null || body.startingPrice === ''
          ? null
          : Number(body.startingPrice);
      if (numeric !== null && (!Number.isFinite(numeric) || numeric < 0)) {
        return NextResponse.json(
          { message: 'Price must be a positive number or left empty (Price on Request).' },
          { status: 400 },
        );
      }
      data.startingPrice = numeric;
    }
    if (body.areasServed !== undefined)
      data.areasServed = String(body.areasServed || '').slice(0, 300) || null;
    if (body.status !== undefined) {
      data.status = ['PUBLISHED', 'DRAFT', 'ARCHIVED'].includes(body.status)
        ? body.status
        : existing.status;
    }
    if (body.imageUrl !== undefined) data.imageUrl = sanitizeImageUrl(body.imageUrl);

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    const contentChanged = ['title', 'description', 'startingPrice', 'imageUrl'].some(
      (key) => key in data,
    );
    if (contentChanged) data.moderationStatus = 'PENDING_REVIEW';

    const service = await prisma.service.update({ where: { id: serviceId }, data });

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: 'SERVICE_UPDATED_BY_SELLER',
        targetType: 'SERVICE',
        targetId: serviceId,
        metadata: `Updated service '${service.title}'`,
      },
    });

    return NextResponse.json({ ok: true, service });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { serviceId } = await req.json();
    if (!serviceId) {
      return NextResponse.json({ message: 'Service ID is required.' }, { status: 400 });
    }

    const service = await prisma.service.findUnique({
      where: { id: String(serviceId) },
      include: { business: true },
    });
    if (!service || service.business.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized service context.' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          actorId: seller.id,
          actorEmail: seller.email,
          action: 'SERVICE_DELETED_BY_SELLER',
          targetType: 'SERVICE',
          targetId: service.id,
          metadata: `Deleted service '${service.title}'`,
        },
      });
      await tx.service.delete({ where: { id: service.id } });
    });

    return NextResponse.json({ ok: true, deletedId: service.id });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { businessId, title, startingPrice, description, areasServed, imageUrl } = await req.json();

    if (!businessId || !title) {
      return NextResponse.json({ message: 'Title and business ID are required.' }, { status: 400 });
    }

    const business = await assertBusinessOwnership(seller, businessId);
    if (!business) {
      return NextResponse.json({ message: 'Unauthorized business context.' }, { status: 403 });
    }

    const { plan } = await getSellerPlan(seller.id);
    const maxServices = plan?.maxServicesPerBusiness ?? 5;

    const numericPrice =
      startingPrice === null || startingPrice === undefined || startingPrice === ''
        ? null
        : Number(startingPrice);
    if (numericPrice !== null && (!Number.isFinite(numericPrice) || numericPrice < 0)) {
      return NextResponse.json({ message: 'Price must be a positive number or left empty (Price on Request).' }, { status: 400 });
    }

    const service = await prisma.$transaction(async (tx) => {
      const activeCount = await tx.service.count({
        where: { businessId, status: { in: ['PUBLISHED', 'DRAFT'] } },
      });
      if (activeCount >= maxServices) {
        throw new Error(
          `ENTITLEMENT_LIMIT:Your plan allows up to ${maxServices} service listings per business. Upgrade to publish more.`,
        );
      }
      const slug = await uniqueListingSlug(title);
      return tx.service.create({
        data: {
          businessId,
          title: String(title).trim(),
          slug,
          description: String(description || '').slice(0, 5000),
          startingPrice: numericPrice,
          currency: 'XAF',
          imageUrl: sanitizeImageUrl(imageUrl),
          areasServed: String(areasServed || `${business.city} & Region`).slice(0, 300),
          status: 'PUBLISHED',
          moderationStatus: 'PENDING_REVIEW',
        },
      });
    });

    return NextResponse.json({ ok: true, service });
  } catch (err: any) {
    if (err?.message?.startsWith('ENTITLEMENT_LIMIT:')) {
      return NextResponse.json({ message: err.message.replace('ENTITLEMENT_LIMIT:', '') }, { status: 403 });
    }
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
