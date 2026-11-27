import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, isResponse } from '@/lib/auth/guards';

/** Switch the active business context for the seller console. */
export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { businessId } = await req.json();
    const business = businessId
      ? await prisma.business.findFirst({ where: { id: String(businessId), ownerId: seller.id } })
      : null;

    if (!business) {
      return NextResponse.json({ message: 'Business not found in your account.' }, { status: 404 });
    }

    const response = NextResponse.json({ ok: true, activeBizId: business.id });
    response.cookies.set('ernexia_active_biz', business.id, {
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
