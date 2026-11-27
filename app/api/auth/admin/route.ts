import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { isAuthorizedAdminEmail, normalizeEmail } from '@/lib/auth/admin-auth';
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
      return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    }

    const normEmail = normalizeEmail(String(email));

    // 1. Strict server-side email allowlist — reject before any password step.
    if (!isAuthorizedAdminEmail(normEmail)) {
      await prisma.auditLog.create({
        data: {
          actorEmail: normEmail || 'unknown',
          action: 'ADMIN_ACCESS_DENIED_UNAUTHORIZED_EMAIL',
          targetType: 'ADMIN_PORTAL',
          metadata: `Unauthorized admin login attempt for ${normEmail}`,
        },
      });
      return NextResponse.json(
        { message: 'Forbidden: Access denied. Only the configured platform administrator can enter this area.' },
        { status: 403 }
      );
    }

    // 2. Verify the real account credentials (scrypt hash in DB).
    const admin = await prisma.user.findUnique({ where: { email: normEmail } });
    if (!admin || admin.role !== 'ADMIN' || !verifyPassword(password, admin.passwordHash)) {
      await prisma.auditLog.create({
        data: {
          actorId: admin?.id,
          actorEmail: normEmail,
          action: 'ADMIN_LOGIN_FAILED_BAD_PASSWORD',
          targetType: 'ADMIN_PORTAL',
        },
      });
      return NextResponse.json({ message: 'Invalid administrator credentials.' }, { status: 401 });
    }

    // 3. Issue signed sessions bound to the verified user id.
    setSessionCookie(admin);

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: normEmail,
        action: 'ADMIN_LOGIN_SUCCESS',
        targetType: 'ADMIN_PORTAL',
      },
    });

    return NextResponse.json({ ok: true, email: normEmail, role: 'ADMIN' });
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
