import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';
import { buildVerificationMetadata, VERIFICATION_ACTIONS } from '@/lib/verification';

/**
 * Administrator decisions on seller verification requests. Approving is the
 * only path that sets `Business.verifiedBadge`.
 */
export async function POST(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const body = await req.json().catch(() => ({}));
    const businessId = String(body.businessId ?? '').trim();
    const action = String(body.action ?? '').toUpperCase();
    const decisionNote = String(body.note ?? '').trim().slice(0, 600);

    if (!businessId) {
      return NextResponse.json({ message: 'Business ID is required.' }, { status: 400 });
    }
    if (action !== 'APPROVE' && action !== 'REJECT') {
      return NextResponse.json({ message: 'Unknown verification action.' }, { status: 400 });
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      select: { id: true, name: true, verifiedBadge: true, ownerId: true },
    });
    if (!business) {
      return NextResponse.json({ message: 'Business not found.' }, { status: 404 });
    }

    const latest = await prisma.auditLog.findFirst({
      where: {
        targetType: 'BUSINESS',
        targetId: business.id,
        action: { in: [...VERIFICATION_ACTIONS] },
      },
      orderBy: { createdAt: 'desc' },
      select: { action: true },
    });
    if (latest?.action !== 'VERIFICATION_REQUESTED') {
      return NextResponse.json(
        { message: 'This business has no pending verification request.' },
        { status: 409 },
      );
    }

    const approved = action === 'APPROVE';

    await prisma.$transaction([
      prisma.auditLog.create({
        data: {
          actorId: admin.id,
          actorEmail: admin.email,
          action: approved ? 'VERIFICATION_APPROVED' : 'VERIFICATION_REJECTED',
          targetType: 'BUSINESS',
          targetId: business.id,
          metadata: buildVerificationMetadata({ businessName: business.name, decisionNote }),
        },
      }),
      prisma.business.update({
        where: { id: business.id },
        data: approved
          ? { verifiedBadge: true, reviewedOn: new Date() }
          : { reviewedOn: new Date() },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      message: approved ? 'Business verified.' : 'Verification request rejected.',
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    return NextResponse.json(
      { message: err.message ?? 'Could not apply the verification decision.' },
      { status: 500 },
    );
  }
}
