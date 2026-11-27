import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json(
        { message: 'The database is waking up. Please try again in a moment.' },
        { status: 503 },
      );
    }
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required.' }, { status: 400 });
    }

    const normEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normEmail } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }

    // Signed, httpOnly session cookie — not forgeable by the client.
    setSessionCookie(user);

    const firstBiz = await prisma.business.findFirst({
      where: { ownerId: user.id },
      select: { id: true },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: user.email,
        action: 'SELLER_LOGIN_SUCCESS',
        targetType: 'USER',
        targetId: user.id,
      },
    });

    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
      activeBizId: firstBiz?.id ?? '',
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json(
        { message: 'The database is waking up. Please try again in a moment.' },
        { status: 503 },
      );
    }
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
