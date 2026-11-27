import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, isResponse } from '@/lib/auth/guards';
import { hashPassword, verifyPassword } from '@/lib/auth/password';

/** Update seller identity details or rotate the account password. */
export async function PATCH(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.fullName !== undefined) {
      const fullName = String(body.fullName).trim();
      if (fullName.length < 2) {
        return NextResponse.json({ message: 'Enter your full name.' }, { status: 400 });
      }
      data.fullName = fullName.slice(0, 100);
    }

    if (body.phone !== undefined) {
      const phone = String(body.phone).trim();
      if (!/^\+?[0-9 ]{8,20}$/.test(phone)) {
        return NextResponse.json(
          { message: 'Enter a valid phone number, for example +237 6 50 00 00 00.' },
          { status: 400 },
        );
      }
      data.phone = phone;
    }

    if (body.newPassword !== undefined) {
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 8 || newPassword.length > 72) {
        return NextResponse.json(
          { message: 'New password must be between 8 and 72 characters.' },
          { status: 400 },
        );
      }
      if (!verifyPassword(currentPassword, seller.passwordHash)) {
        return NextResponse.json({ message: 'Current password is incorrect.' }, { status: 403 });
      }
      data.passwordHash = hashPassword(newPassword);
      data.sessionVersion = seller.sessionVersion + 1;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    const updated = await prisma.user.update({ where: { id: seller.id }, data });

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: data.passwordHash ? 'SELLER_PASSWORD_CHANGED' : 'SELLER_PROFILE_UPDATED',
        targetType: 'USER',
        targetId: seller.id,
        metadata: data.passwordHash
          ? 'Seller rotated their account password'
          : 'Seller updated identity details',
      },
    });

    return NextResponse.json({
      ok: true,
      user: { id: updated.id, fullName: updated.fullName, phone: updated.phone, email: updated.email },
      passwordChanged: Boolean(data.passwordHash),
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
