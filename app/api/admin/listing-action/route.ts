import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';

const ACTIONS = ['APPROVE', 'REJECT', 'ARCHIVE', 'RESTORE', 'REVIEW', 'DELETE'] as const;
type Action = (typeof ACTIONS)[number];

/**
 * Listing moderation and lifecycle control for administrators.
 * Applies to both products and services via the `kind` discriminator.
 */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const { listingId, kind, action } = await req.json();
    if (!listingId || !['product', 'service'].includes(kind) || !ACTIONS.includes(action)) {
      return NextResponse.json({ message: 'Invalid listing action.' }, { status: 400 });
    }

    const isProduct = kind === 'product';
    const record = isProduct
      ? await prisma.product.findUnique({
          where: { id: String(listingId) },
          include: { business: true },
        })
      : await prisma.service.findUnique({
          where: { id: String(listingId) },
          include: { business: true },
        });

    if (!record) {
      return NextResponse.json({ message: 'Listing not found.' }, { status: 404 });
    }

    const data: Record<string, unknown> =
      action === 'APPROVE'
        ? { moderationStatus: 'APPROVED', status: 'PUBLISHED' }
        : action === 'REJECT'
          ? { moderationStatus: 'REJECTED', status: 'DRAFT' }
          : action === 'ARCHIVE'
            ? { status: 'ARCHIVED' }
            : action === 'RESTORE'
              ? { status: 'PUBLISHED' }
              : action === 'REVIEW'
                ? { moderationStatus: 'PENDING_REVIEW' }
                : {};

    if (action === 'DELETE') {
      await prisma.$transaction(async (tx) => {
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            actorEmail: admin.email,
            action: `ADMIN_${isProduct ? 'PRODUCT' : 'SERVICE'}_DELETE`,
            targetType: isProduct ? 'PRODUCT' : 'SERVICE',
            targetId: record.id,
            metadata: `Deleted '${record.title}' from '${record.business.name}'`,
          },
        });
        if (isProduct) await tx.product.delete({ where: { id: record.id } });
        else await tx.service.delete({ where: { id: record.id } });
      });
      return NextResponse.json({ ok: true, deletedId: record.id });
    }

    const updated = isProduct
      ? await prisma.product.update({ where: { id: record.id }, data })
      : await prisma.service.update({ where: { id: record.id }, data });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: `ADMIN_${isProduct ? 'PRODUCT' : 'SERVICE'}_${action}`,
        targetType: isProduct ? 'PRODUCT' : 'SERVICE',
        targetId: record.id,
        metadata: `Administrator executed ${action} on '${record.title}' (${record.business.name})`,
      },
    });

    return NextResponse.json({ ok: true, listing: updated });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
