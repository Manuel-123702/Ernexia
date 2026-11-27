import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { requireSeller, isResponse } from '@/lib/auth/guards';
import {
  VERIFICATION_ACTIONS,
  buildVerificationMetadata,
  verificationStates,
} from '@/lib/verification';

/**
 * Seller side of the verification workflow. A request is recorded for the
 * administrator to review; nothing is ever auto-approved and the badge is only
 * set by an administrator.
 */
export async function GET() {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const businesses = await prisma.business.findMany({
      where: { ownerId: seller.id },
      select: { id: true, name: true, slug: true, city: true, verifiedBadge: true },
      orderBy: { createdAt: 'asc' },
    });

    const logs = businesses.length
      ? await prisma.auditLog.findMany({
          where: {
            targetType: 'BUSINESS',
            targetId: { in: businesses.map((business) => business.id) },
            action: { in: [...VERIFICATION_ACTIONS] },
          },
          orderBy: { createdAt: 'desc' },
          take: 200,
        })
      : [];

    const states = verificationStates(logs, businesses.map((business) => business.id));

    return NextResponse.json({
      ok: true,
      businesses: businesses.map((business) => ({
        ...business,
        verification: states[business.id],
      })),
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    return NextResponse.json({ message: err.message ?? 'Could not load verification.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const body = await req.json().catch(() => ({}));
    const businessId = String(body.businessId ?? '').trim();
    const note = String(body.note ?? '').trim().slice(0, 600);
    const contactPhone = String(body.contactPhone ?? '').trim().slice(0, 40);
    const contactEmail = String(body.contactEmail ?? '').trim().slice(0, 160);
    const attested = body.attested === true;

    if (!businessId) {
      return NextResponse.json({ message: 'Choose a business to verify.' }, { status: 400 });
    }
    if (!attested) {
      return NextResponse.json(
        { message: 'Confirm that you own or manage this business.' },
        { status: 400 },
      );
    }
    if (note.length < 20) {
      return NextResponse.json(
        { message: 'Describe how you can prove ownership (at least 20 characters).' },
        { status: 400 },
      );
    }

    const business = await prisma.business.findFirst({
      where: { id: businessId, ownerId: seller.id },
      select: { id: true, name: true, verifiedBadge: true, city: true },
    });
    if (!business) {
      return NextResponse.json({ message: 'Business not found in your account.' }, { status: 404 });
    }
    if (business.verifiedBadge) {
      return NextResponse.json({ message: 'This business is already verified.' }, { status: 409 });
    }

    const latest = await prisma.auditLog.findFirst({
      where: {
        targetType: 'BUSINESS',
        targetId: business.id,
        action: { in: [...VERIFICATION_ACTIONS] },
      },
      orderBy: { createdAt: 'desc' },
      select: { action: true, createdAt: true },
    });
    if (latest?.action === 'VERIFICATION_REQUESTED') {
      return NextResponse.json(
        { message: 'A verification request is already waiting for review.' },
        { status: 409 },
      );
    }

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: 'VERIFICATION_REQUESTED',
        targetType: 'BUSINESS',
        targetId: business.id,
        metadata: buildVerificationMetadata({
          businessName: business.name,
          note,
          contactPhone,
          contactEmail,
        }),
      },
    });

    return NextResponse.json({
      ok: true,
      message: 'Verification requested. An administrator will review it.',
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    return NextResponse.json(
      { message: err.message ?? 'Could not submit the verification request.' },
      { status: 500 },
    );
  }
}
