import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { hashSecurityAnswer, CURATED_SECURITY_QUESTIONS } from '@/lib/auth/security-questions';
import { registrationSchema } from '@/lib/register/schema';
import { setSessionCookie } from '@/lib/auth/session';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function uniqueBusinessSlug(name: string): Promise<string> {
  const base = slugify(name) || 'business';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.business.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = `${base}-${++i}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json(
        { message: 'The database is waking up. Please try again in a moment.' },
        { status: 503 },
      );
    }
    const body = await req.json();

    const parsed = registrationSchema.safeParse({
      account: {
        fullName: body.fullName,
        phone: body.phone,
        email: body.email,
        password: body.password,
        confirmPassword: body.confirmPassword,
      },
      security: {
        slots: [
          { questionId: Number(body.q1Id), answer: body.q1Answer },
          { questionId: Number(body.q2Id), answer: body.q2Answer },
          { questionId: Number(body.q3Id), answer: body.q3Answer },
        ],
      },
      business: {
        name: body.businessName,
        businessType: body.businessType,
        categorySlug: body.categorySlug,
        description: body.description,
        city: body.city,
        locality: body.locality,
        address: body.address,
        whatsappNumber: body.whatsappNumber,
      },
      termsAccepted: body.termsAccepted,
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { message: first?.message ?? 'Invalid registration data.' },
        { status: 400 }
      );
    }

    const { account, security, business } = parsed.data;
    const normEmail = account.email;

    const validQuestionIds = new Set<number>(CURATED_SECURITY_QUESTIONS.map((q) => q.id));
    for (const slot of security.slots) {
      if (!validQuestionIds.has(slot.questionId)) {
        return NextResponse.json({ message: 'Invalid security question selected.' }, { status: 400 });
      }
    }

    // Existing account may add another business under the same credentials,
    // but must re-supply the correct password to prove ownership.
    const existingUser = await prisma.user.findUnique({ where: { email: normEmail } });
    const { verifyPassword } = await import('@/lib/auth/password');
    if (existingUser && !verifyPassword(account.password, existingUser.passwordHash)) {
      return NextResponse.json(
        { message: 'An account with this email exists. Sign in to add another business.' },
        { status: 409 }
      );
    }

    const category = await prisma.businessCategory.findUnique({
      where: { slug: business.categorySlug },
    });
    if (!category) {
      return NextResponse.json({ message: 'Selected category is not available.' }, { status: 400 });
    }

    // ---- Risk-based duplicate business detection (SRS 4.3) ----
    const normName = business.name.trim().toLowerCase();
    const normCity = business.city.trim().toLowerCase();
    const normWa = business.whatsappNumber.replace(/\D/g, '');

    const candidates = await prisma.business.findMany({
      where: {
        OR: [
          { name: { equals: business.name.trim(), mode: 'insensitive' } },
          { whatsappNumber: { contains: normWa.slice(-9) } },
        ],
      },
      select: { id: true, name: true, city: true, whatsappNumber: true },
    });

    let possibleDuplicate = false;
    let duplicateReason: string | undefined;
    let duplicateMatchId: string | null = null;
    for (const c of candidates) {
      const sameName = c.name.trim().toLowerCase() === normName;
      const sameCity = c.city.trim().toLowerCase() === normCity;
      const samePhone = c.whatsappNumber.replace(/\D/g, '').slice(-9) === normWa.slice(-9);
      if ((sameName && sameCity) || (sameName && samePhone)) {
        possibleDuplicate = true;
        duplicateReason = `Possible match with an existing business named '${c.name}' in '${c.city}'.`;
        duplicateMatchId = c.id;
        break;
      }
    }

    const freePlan = await prisma.plan.findUnique({ where: { code: 'FREE' } });
    const answerSalt = crypto.randomBytes(16).toString('hex');

    // Resolve the unique slug *before* opening the transaction. This lookup
    // uses its own pooled connection; running it inside an interactive
    // transaction on a high-latency Neon link is what expired the 5s timeout.
    const slug = await uniqueBusinessSlug(business.name);

    const result = await prisma.$transaction(
      async (tx) => {
      // Create or reuse seller account
      let userId: string;
      if (existingUser) {
        userId = existingUser.id;
      } else {
        const user = await tx.user.create({
          data: {
            email: normEmail,
            fullName: account.fullName,
            phone: account.phone,
            role: 'SELLER',
            emailVerified: true, // verification provider hook point (Clerk) — see README
            passwordHash: hashPassword(account.password),
          },
        });
        userId = user.id;

        for (let i = 0; i < security.slots.length; i++) {
          const slot = security.slots[i];
          await tx.sellerSecurityAnswer.create({
            data: {
              userId,
              slot: i + 1,
              questionId: slot.questionId,
              answerHash: `${answerSalt}$${hashSecurityAnswer(slot.answer, answerSalt)}`,
            },
          });
        }

        if (freePlan) {
          await tx.subscription.create({
            data: { sellerId: userId, planId: freePlan.id, status: 'ACTIVE', interval: 'monthly' },
          });
        }
      }

      // Atomic free-plan business limit check inside the transaction
      const bizCount = await tx.business.count({ where: { ownerId: userId } });
      const maxBusinesses = freePlan?.maxBusinesses ?? 3;
      if (bizCount >= maxBusinesses) {
        throw new Error(
          `ENTITLEMENT_LIMIT:Plan allows up to ${maxBusinesses} businesses. Upgrade to add more.`,
        );
      }

      const newBusiness = await tx.business.create({
        data: {
          ownerId: userId,
          name: business.name,
          slug,
          categorySlug: business.categorySlug,
          businessType: business.businessType,
          description: business.description,
          country: 'Cameroon',
          city: business.city,
          locality: business.locality || null,
          address: business.address || null,
          whatsappNumber: business.whatsappNumber,
          status: possibleDuplicate ? 'PENDING_REVIEW' : 'ACTIVE',
          possibleDuplicate,
          duplicateReason,
        },
      });

      if (possibleDuplicate && duplicateMatchId) {
        await tx.businessDuplicateReview.create({
          data: {
            businessId: newBusiness.id,
            matchedBusinessId: duplicateMatchId,
            confidenceScore: 0.8,
            duplicateSignals: duplicateReason ?? 'name+city match',
            status: 'PENDING',
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: userId,
          actorEmail: normEmail,
          action: 'SELLER_REGISTERED_BUSINESS',
          targetType: 'BUSINESS',
          targetId: newBusiness.id,
          metadata: possibleDuplicate
            ? `Registered '${business.name}' — flagged for duplicate review.`
            : `Registered '${business.name}' in ${business.city}.`,
        },
      });

      return { userId, business: newBusiness };
      },
      // Neon round-trips are slow; the default 5s interactive budget is far
      // too tight for six dependent writes.
      { maxWait: 20_000, timeout: 30_000 },
    );

    const sessionUser = await prisma.user.findUnique({ where: { id: result.userId } });
    if (sessionUser) setSessionCookie(sessionUser);

    return NextResponse.json({
      ok: true,
      userId: result.userId,
      businessId: result.business.id,
      slug: result.business.slug,
      possibleDuplicate,
      message: possibleDuplicate
        ? 'Registration received. Your business is pending duplicate review.'
        : 'Registration successful.',
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json(
        { message: 'The database is waking up. Please try again in a moment.' },
        { status: 503 },
      );
    }
    if (err?.message?.startsWith('ENTITLEMENT_LIMIT:')) {
      return NextResponse.json({ message: err.message.replace('ENTITLEMENT_LIMIT:', '') }, { status: 403 });
    }
    if (err?.code === 'P2002') {
      return NextResponse.json({ message: 'This email or business is already registered.' }, { status: 409 });
    }
    return NextResponse.json({ message: err.message || 'Registration failed.' }, { status: 500 });
  }
}
