import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, getSellerPlan, assertBusinessOwnership, isResponse } from '@/lib/auth/guards';
import { sanitizeImageUrl } from '@/lib/uploads';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function uniqueListingSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugify(title) || 'listing';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [p, s] = await Promise.all([
      prisma.product.findUnique({ where: { slug } }),
      prisma.service.findUnique({ where: { slug } }),
    ]);
    if ((!p || p.id === excludeId) && (!s || s.id === excludeId)) return slug;
    slug = `${base}-${++i}`;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const body = await req.json();
    const productId = String(body.productId || body.id || '');
    if (!productId) {
      return NextResponse.json({ message: 'Product ID is required.' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
      include: { business: true },
    });
    if (!existing || existing.business.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized product context.' }, { status: 403 });
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = String(body.title).trim().slice(0, 160);
    if (body.description !== undefined) data.description = String(body.description).slice(0, 5000);
    if (body.price !== undefined) {
      const numeric =
        body.price === null || body.price === '' ? null : Number(body.price);
      if (numeric !== null && (!Number.isFinite(numeric) || numeric < 0)) {
        return NextResponse.json(
          { message: 'Price must be a positive number or left empty (Price on Request).' },
          { status: 400 },
        );
      }
      data.price = numeric;
    }
    if (body.condition !== undefined) {
      data.condition = ['new', 'used', 'refurbished'].includes(body.condition)
        ? body.condition
        : existing.condition;
    }
    if (body.status !== undefined) {
      data.status = ['PUBLISHED', 'DRAFT', 'ARCHIVED'].includes(body.status)
        ? body.status
        : existing.status;
    }
    if (body.imageUrl !== undefined) data.imageUrl = sanitizeImageUrl(body.imageUrl);

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    // Content edits re-enter moderation; visibility-only changes do not.
    const contentChanged = ['title', 'description', 'price', 'imageUrl'].some(
      (key) => key in data,
    );
    if (contentChanged) data.moderationStatus = 'PENDING_REVIEW';

    const product = await prisma.product.update({ where: { id: productId }, data });

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: 'PRODUCT_UPDATED_BY_SELLER',
        targetType: 'PRODUCT',
        targetId: productId,
        metadata: `Updated product '${product.title}'`,
      },
    });

    return NextResponse.json({ ok: true, product });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { productId } = await req.json();
    if (!productId) {
      return NextResponse.json({ message: 'Product ID is required.' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: String(productId) },
      include: { business: true },
    });
    if (!product || product.business.ownerId !== seller.id) {
      return NextResponse.json({ message: 'Unauthorized product context.' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          actorId: seller.id,
          actorEmail: seller.email,
          action: 'PRODUCT_DELETED_BY_SELLER',
          targetType: 'PRODUCT',
          targetId: product.id,
          metadata: `Deleted product '${product.title}'`,
        },
      });
      await tx.product.delete({ where: { id: product.id } });
    });

    return NextResponse.json({ ok: true, deletedId: product.id });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { businessId, title, price, description, condition, imageUrl } = await req.json();

    if (!businessId || !title) {
      return NextResponse.json({ message: 'Title and business ID are required.' }, { status: 400 });
    }

    // Verify ownership
    const business = await assertBusinessOwnership(seller, businessId);
    if (!business) {
      return NextResponse.json({ message: 'Unauthorized business context.' }, { status: 403 });
    }

    const { plan } = await getSellerPlan(seller.id);
    const maxProducts = plan?.maxProductsPerBusiness ?? 5;

    const numericPrice = price === null || price === undefined || price === '' ? null : Number(price);
    if (numericPrice !== null && (!Number.isFinite(numericPrice) || numericPrice < 0)) {
      return NextResponse.json({ message: 'Price must be a positive number or left empty (Price on Request).' }, { status: 400 });
    }

    const product = await prisma.$transaction(async (tx) => {
      const activeCount = await tx.product.count({
        where: { businessId, status: { in: ['PUBLISHED', 'DRAFT'] } },
      });
      if (activeCount >= maxProducts) {
        throw new Error(
          `ENTITLEMENT_LIMIT:Your plan allows up to ${maxProducts} product listings per business. Upgrade to publish more.`,
        );
      }
      const slug = await uniqueListingSlug(title);
      return tx.product.create({
        data: {
          businessId,
          title: String(title).trim(),
          slug,
          description: String(description || '').slice(0, 5000),
          price: numericPrice,
          currency: 'XAF',
          condition: ['new', 'used', 'refurbished'].includes(condition) ? condition : 'new',
          imageUrl: sanitizeImageUrl(imageUrl),
          availability: 'in_stock',
          status: 'PUBLISHED',
          moderationStatus: 'PENDING_REVIEW',
        },
      });
    });

    return NextResponse.json({ ok: true, product });
  } catch (err: any) {
    if (err?.message?.startsWith('ENTITLEMENT_LIMIT:')) {
      return NextResponse.json({ message: err.message.replace('ENTITLEMENT_LIMIT:', '') }, { status: 403 });
    }
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
