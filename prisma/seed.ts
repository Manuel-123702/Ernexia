/**
 * ERNEXIA database seed — safe reference data + the source-backed directory.
 * Run: npx tsx prisma/seed.ts
 *
 * Seeds: security questions, the 30 business activities, plans, Cameroon
 * location reference data, the configured administrator account (credentials
 * from env), a demo seller, and 600 source-backed businesses (20 per activity)
 * with their catalogue examples.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';
import crypto from 'node:crypto';
import { DIRECTORY_ACTIVITIES, DIRECTORY_BUSINESSES } from '../lib/directory';
import { CAMEROON_CITIES } from '../lib/cameroon-geography';
import { CURATED_SECURITY_QUESTIONS, hashSecurityAnswer } from '../lib/auth/security-questions';
import { CONFIGURED_ADMIN_EMAIL } from '../lib/auth/admin-auth';
import { DEFAULT_PLANS } from '../lib/entitlements/engine';

// Minimal .env loader (tsx does not auto-load .env)
try {
  const envPath = join(process.cwd(), '.env');
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {
  /* .env optional when env vars are already set */
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      // Neon compute wakes from idle in ~20s; the 5s default surfaces as P1001.
      url: (() => {
        const raw = process.env.DATABASE_URL;
        if (!raw) return undefined;
        try {
          const url = new URL(raw);
          if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '45');
          if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '45');
          return url.toString();
        } catch {
          return raw;
        }
      })(),
    },
  },
});
const EDITORIAL_EMAIL = 'directory@ernexia.cm';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

async function seedBusiness(
  business: (typeof DIRECTORY_BUSINESSES)[number],
  ownerId: string,
) {
  const stored = await prisma.business.upsert({
    where: { slug: business.slug },
    update: {
      name: business.name,
      categorySlug: business.activitySlug,
      description: business.description,
      city: business.city,
      region: business.region,
      locality: business.locality,
      address: business.address,
      latitude: business.latitude,
      longitude: business.longitude,
      phone: business.phone,
      email: business.email,
      whatsappNumber: business.whatsappNumber,
      website: business.website,
      sourceUrl: business.sourceUrl,
      reviewedOn: new Date(business.reviewedOn),
      sortOrder: business.sortOrder,
      isFeatured: business.isFeatured,
      status: 'ACTIVE',
      ownerId,
    },
    create: {
      ownerId,
      name: business.name,
      slug: business.slug,
      categorySlug: business.activitySlug,
      businessType: 'both',
      description: business.description,
      country: 'Cameroon',
      region: business.region,
      city: business.city,
      locality: business.locality,
      address: business.address,
      latitude: business.latitude,
      longitude: business.longitude,
      phone: business.phone,
      email: business.email,
      whatsappNumber: business.whatsappNumber,
      website: business.website,
      status: 'ACTIVE',
      possibleDuplicate: false,
      isFeatured: business.isFeatured,
      verifiedBadge: false, // editorial directory entry — not a registered/verified partner
      sourceUrl: business.sourceUrl,
      reviewedOn: new Date(business.reviewedOn),
      sortOrder: business.sortOrder,
    },
  });

  for (const [index, offering] of business.offerings.entries()) {
    const slug = `${business.slug}-${offering.kind}-${index + 1}`;
    if (offering.kind === 'product') {
      await prisma.product.upsert({
        where: { slug },
        update: { title: offering.title, description: offering.description, sortOrder: index },
        create: {
          businessId: stored.id,
          title: offering.title,
          slug,
          description: offering.description,
          price: null, // Price on Request — no fabricated prices
          currency: 'XAF',
          condition: 'new',
          availability: 'in_stock',
          status: 'PUBLISHED',
          moderationStatus: 'APPROVED',
          sortOrder: index,
        },
      });
    } else {
      await prisma.service.upsert({
        where: { slug },
        update: { title: offering.title, description: offering.description, sortOrder: index },
        create: {
          businessId: stored.id,
          title: offering.title,
          slug,
          description: offering.description,
          startingPrice: null, // Price on Request
          currency: 'XAF',
          areasServed: `${business.city} & Nationwide`,
          status: 'PUBLISHED',
          moderationStatus: 'APPROVED',
          sortOrder: index,
        },
      });
    }
  }
}

async function main() {
  // 1. Security questions
  for (const q of CURATED_SECURITY_QUESTIONS) {
    await prisma.sellerSecurityQuestion.upsert({
      where: { id: q.id },
      update: { question: q.question },
      create: { id: q.id, question: q.question },
    });
  }

  // 2. Business activities — the thirty published activities
  for (const [i, activity] of DIRECTORY_ACTIVITIES.entries()) {
    await prisma.businessCategory.upsert({
      where: { slug: activity.slug },
      update: { label: activity.label, icon: activity.icon, sortOrder: i },
      create: {
        slug: activity.slug,
        label: activity.label,
        icon: activity.icon,
        sortOrder: i,
      },
    });
  }

  // 3. Plans (prices/limits admin-configurable in DB)
  for (const p of Object.values(DEFAULT_PLANS)) {
    await prisma.plan.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        priceMonthly: p.priceMonthlyXaf,
        priceYearly: p.priceYearlyXaf,
        maxBusinesses: p.maxBusinesses,
        maxProductsPerBusiness: p.maxProductsPerBusiness,
        maxServicesPerBusiness: p.maxServicesPerBusiness,
        isFeaturedEligible: p.featuredEligible,
        advancedAnalytics: p.advancedAnalytics,
      },
      create: {
        code: p.code,
        name: p.name,
        description: p.name,
        priceMonthly: p.priceMonthlyXaf,
        priceYearly: p.priceYearlyXaf,
        maxBusinesses: p.maxBusinesses,
        maxProductsPerBusiness: p.maxProductsPerBusiness,
        maxServicesPerBusiness: p.maxServicesPerBusiness,
        isFeaturedEligible: p.featuredEligible,
        advancedAnalytics: p.advancedAnalytics,
      },
    });
  }

  // 4. Cameroon location reference data (suggestions only — never an access gate)
  for (const city of CAMEROON_CITIES) {
    await prisma.cameroonLocation.upsert({
      where: { id: `${city.region}|${city.division ?? ''}|${city.name}` },
      update: { isMajorCity: Boolean(city.isMajorHub) },
      create: {
        id: `${city.region}|${city.division ?? ''}|${city.name}`,
        region: city.region,
        division: city.division ?? null,
        city: city.name,
        isMajorCity: Boolean(city.isMajorHub),
      },
    });
  }

  // 5. Administrator bootstrap — credentials come from server-side env only.
  const adminPassword = process.env.ERNEXIA_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    console.warn('WARN: ERNEXIA_ADMIN_PASSWORD missing or too short — admin account created with unusable password. Set it and re-run seed.');
  }
  const admin = await prisma.user.upsert({
    where: { email: CONFIGURED_ADMIN_EMAIL },
    update: { role: 'ADMIN' },
    create: {
      email: CONFIGURED_ADMIN_EMAIL,
      fullName: 'Platform Administrator',
      phone: process.env.NEXT_PUBLIC_ADMIN_PHONE_1 || '',
      role: 'ADMIN',
      emailVerified: true,
      passwordHash: adminPassword ? hashPassword(adminPassword) : hashPassword(crypto.randomBytes(32).toString('hex')),
    },
  });
  void admin;

  // 6. Demo seller (documented demo credentials, NOT an admin)
  const demoSeller = await prisma.user.upsert({
    where: { email: 'seller@ernexia.cm' },
    update: {},
    create: {
      email: 'seller@ernexia.cm',
      fullName: 'Demo Seller',
      phone: '+237670000111',
      role: 'SELLER',
      emailVerified: true,
      passwordHash: hashPassword('demo1234'),
    },
  });

  // Demo seller security answers (salted HMAC, stored as salt$hash)
  const demoSalt = crypto.randomBytes(16).toString('hex');
  const demoAnswers: [number, string][] = [
    [1, 'Lycée Général Leclerc'],
    [2, 'Douala'],
    [3, 'Therese'],
  ];
  for (const [slot, answer] of demoAnswers) {
    await prisma.sellerSecurityAnswer.upsert({
      where: { userId_slot: { userId: demoSeller.id, slot } },
      update: {},
      create: {
        userId: demoSeller.id,
        slot,
        questionId: demoAnswers[slot - 1][0],
        answerHash: `${demoSalt}$${hashSecurityAnswer(answer, demoSalt)}`,
      },
    });
  }

  // FREE subscription for demo seller
  const freePlan = await prisma.plan.findUnique({ where: { code: 'FREE' } });
  if (freePlan) {
    await prisma.subscription.upsert({
      where: { id: `sub_${demoSeller.id}` },
      update: {},
      create: {
        id: `sub_${demoSeller.id}`,
        sellerId: demoSeller.id,
        planId: freePlan.id,
        status: 'ACTIVE',
        interval: 'monthly',
      },
    });
  }

  // 7. Editorial directory owner — a service account, not a login identity.
  const editorialOwner = await prisma.user.upsert({
    where: { email: EDITORIAL_EMAIL },
    update: { role: 'SELLER' },
    create: {
      email: EDITORIAL_EMAIL,
      fullName: 'ERNEXIA Editorial Directory',
      phone: '',
      role: 'SELLER',
      emailVerified: true,
      passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
    },
  });

  // 8. The source-backed directory: 30 activities × 20 businesses.
  for (let i = 0; i < DIRECTORY_BUSINESSES.length; i += 10) {
    await Promise.all(
      DIRECTORY_BUSINESSES.slice(i, i + 10).map((business) =>
        seedBusiness(business, editorialOwner.id),
      ),
    );
  }

  // 8b. Demo console ownership.
  // Three real, source-backed profiles (distinct activities, each with a live
  // website) are assigned to the documented demo seller so the seller console
  // can be explored end-to-end. Ownership is a demo convenience only: public
  // pages keep their original source URL, review date and catalogue
  // disclosure, and nothing about the companies is invented.
  const DEMO_OWNED_SLUGS = ['ensky-solar-douala', 'kleda-yaounde', 'smpc-dschang'];
  await prisma.business.updateMany({
    where: { slug: { in: DEMO_OWNED_SLUGS } },
    data: { ownerId: demoSeller.id },
  });

  // 9. Remove directory records that are no longer published (previous seeds).
  const publishedSlugs = new Set(DIRECTORY_BUSINESSES.map((business) => business.slug));
  const previous = await prisma.business.findMany({
    where: {
      owner: { email: { in: [CONFIGURED_ADMIN_EMAIL, EDITORIAL_EMAIL] } },
    },
    select: { id: true, slug: true },
  });
  const staleIds = previous
    .filter((business) => !publishedSlugs.has(business.slug))
    .map((business) => business.id);
  if (staleIds.length > 0) {
    await prisma.business.deleteMany({ where: { id: { in: staleIds } } });
    console.log(`Removed ${staleIds.length} superseded directory records.`);
  }

  // 10. Remove superseded category rows that no business references.
  const activitySlugs = DIRECTORY_ACTIVITIES.map((activity) => activity.slug);
  await prisma.businessCategory.deleteMany({
    where: { slug: { notIn: activitySlugs }, businesses: { none: {} } },
  });

  const counts = await Promise.all([
    prisma.business.count({ where: { status: 'ACTIVE' } }),
    prisma.product.count(),
    prisma.service.count(),
    prisma.businessCategory.count(),
  ]);

  console.log('Seed complete.');
  console.log(`  Admin: ${CONFIGURED_ADMIN_EMAIL} (password from ERNEXIA_ADMIN_PASSWORD env)`);
  console.log('  Demo seller: seller@ernexia.cm / demo1234');
  console.log(
    `  Directory: ${counts[0]} active businesses · ${counts[1]} products · ${counts[2]} services · ${counts[3]} activities`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
