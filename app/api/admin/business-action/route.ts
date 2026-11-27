import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';

const ACTIONS = [
  'VERIFY',
  'UNVERIFY',
  'APPROVE',
  'SUSPEND',
  'REINSTATE',
  'FEATURE',
  'UNFEATURE',
  'DISMISS_DUPLICATE',
] as const;

type Action = (typeof ACTIONS)[number];

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const { businessId, action } = await req.json();
    if (!businessId || !ACTIONS.includes(action as Action)) {
      return NextResponse.json({ message: 'Invalid action.' }, { status: 400 });
    }

    const business = await prisma.business.findUnique({ where: { id: String(businessId) } });
    if (!business) {
      return NextResponse.json({ message: 'Business not found.' }, { status: 404 });
    }

    const data: Record<string, unknown> =
      action === 'VERIFY'
        ? { verifiedBadge: true }
        : action === 'UNVERIFY'
          ? { verifiedBadge: false }
          : action === 'APPROVE'
            ? {
                status: 'ACTIVE',
                possibleDuplicate: false,
                duplicateReason: null,
              }
            : action === 'SUSPEND'
              ? { status: 'SUSPENDED' }
              : action === 'REINSTATE'
                ? { status: 'ACTIVE' }
                : action === 'FEATURE'
                  ? { isFeatured: true }
                  : action === 'UNFEATURE'
                    ? { isFeatured: false }
                    : { possibleDuplicate: false, duplicateReason: null };

    const updated = await prisma.business.update({
      where: { id: business.id },
      data,
    });

    if (action === 'APPROVE') {
      await prisma.businessDuplicateReview.updateMany({
        where: { businessId: business.id, status: 'PENDING' },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          reviewerNotes: `Approved by ${admin.email}`,
        },
      });
    }

    if (action === 'DISMISS_DUPLICATE') {
      await prisma.businessDuplicateReview.updateMany({
        where: { businessId: business.id, status: 'PENDING' },
        data: {
          status: 'REJECTED',
          reviewedAt: new Date(),
          reviewerNotes: `Duplicate signal dismissed by ${admin.email}`,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: `ADMIN_BUSINESS_${action}`,
        targetType: 'BUSINESS',
        targetId: business.id,
        metadata: `Administrator executed ${action} on business '${business.name}'`,
      },
    });

    return NextResponse.json({ ok: true, business: updated });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
