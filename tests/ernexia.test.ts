import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

// 1. Geography imports
import { CAMEROON_REGIONS, CAMEROON_CITIES } from '@/lib/cameroon-geography';

// 2. Source-backed business directory
import {
  DIRECTORY_ACTIVITIES,
  DIRECTORY_BUSINESSES,
  activityCounts,
} from '@/lib/directory';

// 3. Admin Auth imports
import {
  CONFIGURED_ADMIN_EMAIL,
  ADMIN_CONTACT,
  isAuthorizedAdminEmail,
  assertAdminAuthorization,
} from '@/lib/auth/admin-auth';

// 4. Security Questions imports
import {
  CURATED_SECURITY_QUESTIONS,
  normalizeSecurityAnswer,
  hashSecurityAnswer,
  verifySecurityAnswer,
} from '@/lib/auth/security-questions';

// 5. Entitlements Engine imports
import {
  DEFAULT_PLANS,
  computeUsageStatus,
} from '@/lib/entitlements/engine';

// 6. Payment Adapter imports
import { PaymentAdapter } from '@/lib/payments/adapter';
import { resolveProviderConfig } from '@/lib/payments/providers';

// 7. Category taxonomy
import { CATEGORY_META } from '@/lib/constants/categories';

// ============================================================================
// TEST SUITE: Cameroon Geography (All 10 Regions & Major Cities)
// ============================================================================
test('Cameroon Geography covers all 10 administrative regions', () => {
  assert.equal(CAMEROON_REGIONS.length, 10);
  const regions = [...CAMEROON_REGIONS];
  assert.ok(regions.includes('Centre'));
  assert.ok(regions.includes('Littoral'));
  assert.ok(regions.includes('Ouest'));
  assert.ok(regions.includes('Nord-Ouest'));
  assert.ok(regions.includes('Sud-Ouest'));
  assert.ok(regions.includes('Adamaoua'));
  assert.ok(regions.includes('Extrême-Nord'));
  assert.ok(regions.includes('Nord'));
  assert.ok(regions.includes('Sud'));
  assert.ok(regions.includes('Est'));
});

test('Cameroon Cities lookup functions properly across regions', () => {
  assert.ok(CAMEROON_CITIES.length >= 40, 'Must have at least 40 documented Cameroonian cities');
  
  const douala = CAMEROON_CITIES.find((c) => c.name.toLowerCase() === 'douala');
  assert.ok(douala);
  assert.equal(douala.region, 'Littoral');

  const yaounde = CAMEROON_CITIES.find((c) => c.name.toLowerCase() === 'yaoundé');
  assert.ok(yaounde);
  assert.equal(yaounde.region, 'Centre');

  const bamenda = CAMEROON_CITIES.find((c) => c.name.toLowerCase() === 'bamenda');
  assert.ok(bamenda);
  assert.equal(bamenda.region, 'Nord-Ouest');

  const bafoussam = CAMEROON_CITIES.find((c) => c.name.toLowerCase() === 'bafoussam');
  assert.ok(bafoussam);
  assert.equal(bafoussam.region, 'Ouest');
});

// ============================================================================
// TEST SUITE: Source-backed business directory (30 activities × 20 companies)
// ============================================================================
test('Directory publishes exactly thirty business activities', () => {
  assert.equal(DIRECTORY_ACTIVITIES.length, 30);
  const slugs = new Set<string>();
  for (const activity of DIRECTORY_ACTIVITIES) {
    assert.match(activity.slug, /^[a-z0-9-]+$/, `Invalid activity slug: ${activity.slug}`);
    assert.equal(slugs.has(activity.slug), false, `Duplicate activity slug: ${activity.slug}`);
    slugs.add(activity.slug);
    assert.ok(activity.label.length > 0, `${activity.slug} needs a label`);
    assert.ok(activity.short.length > 0, `${activity.slug} needs a short label`);
    assert.ok(activity.blurb.length > 0, `${activity.slug} needs a blurb`);
    assert.ok(activity.offerings.length >= 1, `${activity.slug} needs catalogue examples`);
    for (const offering of activity.offerings) {
      assert.ok(['product', 'service'].includes(offering.kind));
      assert.ok(offering.title.length > 0);
      assert.ok(offering.description.length > 0);
    }
  }
});

test('Directory publishes 600 businesses with exactly 20 per activity', () => {
  assert.equal(DIRECTORY_BUSINESSES.length, 600);
  const counts = activityCounts();
  for (const activity of DIRECTORY_ACTIVITIES) {
    assert.equal(
      counts.get(activity.slug),
      20,
      `${activity.slug} must publish 20 businesses`,
    );
  }
});

test('Every directory business has a traceable source and review date', () => {
  const slugs = new Set<string>();

  for (const business of DIRECTORY_BUSINESSES) {
    assert.equal(slugs.has(business.slug), false, `Duplicate slug: ${business.slug}`);
    slugs.add(business.slug);

    assert.match(business.sourceUrl, /^https?:\/\//, `${business.name} must cite a source URL`);
    assert.match(
      business.reviewedOn,
      /^\d{4}-\d{2}-\d{2}$/,
      `${business.name} must record an ISO review date`,
    );
    assert.ok(!Number.isNaN(Date.parse(business.reviewedOn)), 'Review date must be parseable');
    assert.ok(business.offerings.length >= 1, `${business.name} must list catalogue examples`);
  }
});

test('Directory businesses map to a published activity and documented location', () => {
  const activitySlugs = new Set(DIRECTORY_ACTIVITIES.map((activity) => activity.slug));
  const cityByName = new Map(CAMEROON_CITIES.map((city) => [city.name, city]));

  for (const business of DIRECTORY_BUSINESSES) {
    assert.ok(
      activitySlugs.has(business.activitySlug),
      `${business.name} uses unknown activity '${business.activitySlug}'`,
    );
    const city = cityByName.get(business.city);
    assert.ok(city, `${business.name} uses undocumented city '${business.city}'`);
    assert.equal(
      city?.region,
      business.region,
      `${business.name} lists ${business.city} in the wrong region`,
    );
    assert.ok(
      (CAMEROON_REGIONS as readonly string[]).includes(business.region),
      `${business.name} uses unknown region '${business.region}'`,
    );
  }
});

test('Directory contact details are real-format or absent — never fabricated', () => {
  for (const business of DIRECTORY_BUSINESSES) {
    if (business.phone) {
      assert.match(
        business.phone,
        /^\+237[26]\d{8}$/,
        `${business.name} has an invalid Cameroonian phone: ${business.phone}`,
      );
    }
    if (business.whatsappNumber) {
      assert.match(
        business.whatsappNumber,
        /^\+237[26]\d{8}$/,
        `${business.name} has an invalid WhatsApp number: ${business.whatsappNumber}`,
      );
    }
    if (business.website) {
      assert.match(business.website, /^https?:\/\//, `${business.name} has an invalid website`);
    }
    if (business.email) {
      assert.match(business.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, `${business.name} has an invalid email`);
    }
    assert.ok(!['+237670000111', '+237670000123'].includes(business.phone ?? ''), `${business.name} uses a demo placeholder phone`);
  }
});

test('Directory contains no accidental duplicate name + city pairs', () => {
  const seen = new Map<string, string>();
  for (const business of DIRECTORY_BUSINESSES) {
    const key = `${business.name.trim().toLowerCase()}::${business.city.trim().toLowerCase()}`;
    assert.equal(seen.has(key), false, `Duplicate business entry: ${key}`);
    seen.set(key, business.slug);
  }
});

// ============================================================================
// TEST SUITE: Admin Authorization & Security Policy
// ============================================================================
test('Admin authorization strictly recognizes configured administrator email', () => {
  assert.equal(CONFIGURED_ADMIN_EMAIL, 'tessohmanuel@gmail.com');
  assert.ok(isAuthorizedAdminEmail('tessohmanuel@gmail.com'));
  assert.ok(isAuthorizedAdminEmail('  TESSOHMANUEL@GMAIL.COM  ')); // whitespace and case tolerant

  assert.equal(isAuthorizedAdminEmail('attacker@evil.com'), false);
  assert.equal(isAuthorizedAdminEmail('admin@ernexia.cm'), false);
  assert.equal(isAuthorizedAdminEmail(null), false);
  assert.equal(isAuthorizedAdminEmail(undefined), false);

  assert.doesNotThrow(() => assertAdminAuthorization('tessohmanuel@gmail.com'));
  assert.throws(() => assertAdminAuthorization('unknown@user.cm'), /Forbidden: Access denied/);
});

test('Admin contact identities match authoritative requirements', () => {
  assert.equal(ADMIN_CONTACT.email, 'tessohmanuel@gmail.com');
  assert.equal(ADMIN_CONTACT.phone1, '+237650921917');
  assert.equal(ADMIN_CONTACT.phone2, '+2375207523');
});

// ============================================================================
// TEST SUITE: Security Questions & Password Recovery
// ============================================================================
test('Security questions catalog provides 8 curated questions', () => {
  assert.equal(CURATED_SECURITY_QUESTIONS.length, 8);
  for (const q of CURATED_SECURITY_QUESTIONS) {
    assert.ok(q.id);
    assert.ok(q.question);
  }
});

test('Answer normalization and hashing is resilient to formatting variations', () => {
  const raw1 = '  Douala   ';
  const raw2 = 'douala';
  const raw3 = 'DOUALA';

  assert.equal(normalizeSecurityAnswer(raw1), 'douala');
  assert.equal(normalizeSecurityAnswer(raw2), 'douala');
  assert.equal(normalizeSecurityAnswer(raw3), 'douala');

  const salt = 'ernexia_test_salt';
  const hash1 = hashSecurityAnswer(raw1, salt);
  const hash2 = hashSecurityAnswer(raw2, salt);
  const hash3 = hashSecurityAnswer(raw3, salt);

  assert.equal(hash1, hash2);
  assert.equal(hash2, hash3);
  assert.ok(verifySecurityAnswer(raw3, hash1, salt));
  assert.equal(verifySecurityAnswer('Yaoundé', hash1, salt), false);
});

// ============================================================================
// TEST SUITE: Entitlements Engine (Free Tier & Plan Limits)
// ============================================================================
test('Default FREE Plan enforces exact SRS requirements (3 biz, 5 prod, 5 serv)', () => {
  const freePlan = DEFAULT_PLANS.FREE;
  assert.equal(freePlan.priceMonthlyXaf, 0);
  assert.equal(freePlan.maxBusinesses, 3);
  assert.equal(freePlan.maxProductsPerBusiness, 5);
  assert.equal(freePlan.maxServicesPerBusiness, 5);
  assert.equal(freePlan.featuredEligible, false);
});

test('Entitlements engine allows additions within limits and blocks overflows', () => {
  // Usage: 2 businesses, 4 products, 5 services on FREE plan
  const status = computeUsageStatus('FREE', 2, 4, 5);
  assert.equal(status.canCreateBusiness, true); // 2 < 3
  assert.equal(status.canCreateProduct, true);   // 4 < 5
  assert.equal(status.canCreateService, false);  // 5 >= 5 (at capacity)

  // At business limit
  const fullStatus = computeUsageStatus('FREE', 3, 0, 0);
  assert.equal(fullStatus.canCreateBusiness, false);
});

test('Paid Plans upgrade limits correctly', () => {
  const starter = DEFAULT_PLANS.STARTER;
  assert.equal(starter.maxBusinesses, 5);
  assert.equal(starter.maxProductsPerBusiness, 15);
  assert.equal(starter.maxServicesPerBusiness, 15);
  assert.equal(starter.featuredEligible, true);

  const pro = DEFAULT_PLANS.PRO;
  assert.equal(pro.maxBusinesses, 10);
  assert.equal(pro.maxProductsPerBusiness, 50);
  assert.equal(pro.featuredEligible, true);
});

// ============================================================================
// TEST SUITE: Payment Adapter & Webhook Verification
// ============================================================================
test('PaymentAdapter validates HMAC-SHA256 signatures correctly', () => {
  const secret = process.env.ERNEXIA_PAYMENT_WEBHOOK_SECRET || 'ernexia_dev_webhook_secret_key_2026';
  const payload = JSON.stringify({
    transactionId: 'TXN_TEST_001',
    orderId: 'ORDER_TEST_001',
    status: 'SUCCESS',
    amount: 15000,
    currency: 'XAF',
  });

  const validSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  assert.ok(PaymentAdapter.verifyWebhookSignature(payload, validSignature));
  assert.equal(PaymentAdapter.verifyWebhookSignature(payload, 'tampered_signature'), false);
  assert.equal(PaymentAdapter.verifyWebhookSignature(payload, ''), false);
});

test('Payment providers report an honest unconfigured state', () => {
  const previous = process.env.PAYMENT_PROVIDER;
  const previousSandbox = process.env.PAYMENT_PROVIDER_SANDBOX;

  delete process.env.PAYMENT_PROVIDER;
  delete process.env.PAYMENT_PROVIDER_SANDBOX;
  const unconfigured = resolveProviderConfig();
  assert.equal(unconfigured.code, 'SANDBOX');
  assert.equal(unconfigured.configured, false);
  assert.ok(unconfigured.missing.length > 0);

  process.env.PAYMENT_PROVIDER = 'CAMPAY';
  delete process.env.CAMPAY_APP_ID;
  delete process.env.CAMPAY_APP_SECRET;
  const campaign = resolveProviderConfig();
  assert.equal(campaign.code, 'CAMPAY');
  assert.equal(campaign.configured, false);
  assert.ok(campaign.missing.includes('CAMPAY_APP_ID'));

  if (previous === undefined) delete process.env.PAYMENT_PROVIDER;
  else process.env.PAYMENT_PROVIDER = previous;
  if (previousSandbox === undefined) delete process.env.PAYMENT_PROVIDER_SANDBOX;
  else process.env.PAYMENT_PROVIDER_SANDBOX = previousSandbox;
});

// ============================================================================
// TEST SUITE: Public taxonomy consistency
// ============================================================================
test('Public category metadata mirrors the thirty published activities', () => {
  assert.equal(CATEGORY_META.length, DIRECTORY_ACTIVITIES.length);
  assert.deepEqual(
    CATEGORY_META.map((category) => category.slug),
    DIRECTORY_ACTIVITIES.map((activity) => activity.slug),
  );
  for (const category of CATEGORY_META) {
    assert.ok(category.label.length > 0);
    assert.ok(category.short.length > 0);
    assert.ok(category.blurb.length > 0);
    assert.ok(category.icon.length > 0);
  }
});

