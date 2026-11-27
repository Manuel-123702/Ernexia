import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';

export async function POST(req: NextRequest) {
  try {
    const { email, recoveryToken, newPassword } = await req.json();

    if (!email || !recoveryToken || !newPassword) {
      return NextResponse.json({ message: 'Missing parameters.' }, { status: 400 });
    }

    if (String(newPassword).length < 8) {
      return NextResponse.json({ message: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const normEmail = String(email).trim().toLowerCase();

    // Atomically consume the grant: only succeeds once and before expiry.
    const grant = await prisma.recoveryGrant.findUnique({ where: { token: recoveryToken } });
    if (!grant || grant.email !== normEmail || grant.isUsed || grant.expiresAt < new Date()) {
      return NextResponse.json(
        { message: 'Invalid or expired recovery authorization. Please repeat verification.' },
        { status: 403 }
      );
    }

    const consumed = await prisma.recoveryGrant.updateMany({
      where: { id: grant.id, isUsed: false, expiresAt: { gt: new Date() } },
      data: { isUsed: true },
    });
    if (consumed.count === 0) {
      return NextResponse.json(
        { message: 'Invalid or expired recovery authorization. Please repeat verification.' },
        { status: 403 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: normEmail } });
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    // Bump sessionVersion to revoke all existing sessions, then set new password.
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(newPassword), sessionVersion: { increment: 1 } },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: normEmail,
        action: 'PASSWORD_RESET_SUCCESS',
        targetType: 'USER',
        targetId: user.id,
        metadata: 'Password reset via verified 3-question recovery; sessions revoked.',
      },
    });

    return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
