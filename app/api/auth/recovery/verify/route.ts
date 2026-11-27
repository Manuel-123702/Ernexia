import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db/prisma';
import { verifySecurityAnswer } from '@/lib/auth/security-questions';

export async function POST(req: NextRequest) {
  try {
    const { email, answers } = await req.json();

    if (!email || !answers) {
      return NextResponse.json({ message: 'Missing parameters.' }, { status: 400 });
    }

    const normEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normEmail },
      include: { securityAnswers: true },
    });

    if (!user || user.securityAnswers.length === 0) {
      return NextResponse.json({ message: 'Account not found.' }, { status: 404 });
    }

    // Verify ALL three answers against stored salted hashes (salt$hash format).
    for (const sa of user.securityAnswers) {
      const provided = answers?.[sa.slot] ?? answers?.[String(sa.slot)];
      const [salt, storedHash] = sa.answerHash.split('$');
      if (!provided || !salt || !storedHash || !verifySecurityAnswer(provided, storedHash, salt)) {
        await prisma.auditLog.create({
          data: {
            actorEmail: normEmail,
            action: 'PASSWORD_RECOVERY_FAILED',
            targetType: 'USER',
            targetId: user.id,
            metadata: 'One or more security answers did not match.',
          },
        });
        // Do not reveal which answer was wrong.
        return NextResponse.json(
          { message: 'Security verification failed. Answers do not match our records.' },
          { status: 401 }
        );
      }
    }

    // Issue short-lived, single-use recovery grant (persisted, not in-memory).
    const token = crypto.randomBytes(32).toString('hex');
    await prisma.recoveryGrant.create({
      data: {
        email: normEmail,
        token,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      },
    });

    return NextResponse.json({ ok: true, recoveryToken: token });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
