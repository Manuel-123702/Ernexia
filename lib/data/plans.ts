import { prisma } from '@/lib/db/prisma';
import { DEFAULT_PLANS, type PlanConfig } from '@/lib/entitlements/engine';

export interface PlanView {
  code: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  maxBusinesses: number;
  maxProducts: number;
  maxServices: number;
  featuredEligible: boolean;
  advancedAnalytics: boolean;
  isPopular: boolean;
  features: string[];
}

const COPY: Record<string, { tagline: string; features: string[] }> = {
  FREE: {
    tagline: 'Launch your first presence. No card required.',
    features: [
      'Up to 3 businesses per seller account',
      '5 active products + 5 active services per business',
      'Public profile, WhatsApp & phone contact links',
      'Basic listing analytics',
      'Standard seller support',
    ],
  },
  STARTER: {
    tagline: 'For growing shops and service teams ready to scale.',
    features: [
      'Up to 5 businesses per seller account',
      '15 active products + 15 active services per business',
      'Featured-listing eligibility',
      'Advanced analytics & performance signals',
      'Priority seller support',
    ],
  },
  PRO: {
    tagline: 'The full ERNEXIA growth stack for established operators.',
    features: [
      'Up to 10 businesses per seller account',
      '50 active products + 50 active services per business',
      'Featured business + sponsored placement eligibility',
      'Advanced analytics and exportable reports',
      'Priority onboarding and support',
    ],
  },
};

function fromConfig(config: PlanConfig, isPopular: boolean): PlanView {
  const copy = COPY[config.code] ?? COPY.FREE;
  return {
    code: config.code,
    name: config.name,
    description: copy.tagline,
    priceMonthly: config.priceMonthlyXaf,
    priceYearly: config.priceYearlyXaf,
    currency: 'XAF',
    maxBusinesses: config.maxBusinesses,
    maxProducts: config.maxProductsPerBusiness,
    maxServices: config.maxServicesPerBusiness,
    featuredEligible: config.featuredEligible,
    advancedAnalytics: config.advancedAnalytics,
    isPopular,
    features: copy.features,
  };
}

/**
 * Plans are database-driven, but pricing pages must render instantly. Serve
 * the last known snapshot (seed defaults on first boot) and refresh in the
 * background, exactly like the public directory.
 */
const PLAN_TTL_MS = 5 * 60_000;
let planMemo: PlanView[] | null = null;
let planRefreshAt = 0;
let planRefreshing = false;

function defaultPlans(): PlanView[] {
  return Object.values(DEFAULT_PLANS)
    .sort((a, b) => a.priceMonthlyXaf - b.priceMonthlyXaf)
    .map((plan) => fromConfig(plan, plan.code === 'STARTER'));
}

function refreshPlans() {
  if (planRefreshing) return;
  planRefreshing = true;
  void (async () => {
    try {
      const plans = await prisma.plan.findMany({
        where: { isActive: true },
        orderBy: { priceMonthly: 'asc' },
      });
      if (plans.length > 0) {
        planMemo = plans.map((plan) => {
          const code = plan.code.toUpperCase();
          const copy = COPY[code] ?? COPY.FREE;
          return {
            code,
            name: plan.name,
            description: copy.tagline,
            priceMonthly: Number(plan.priceMonthly),
            priceYearly: Number(plan.priceYearly),
            currency: plan.currency || 'XAF',
            maxBusinesses: plan.maxBusinesses,
            maxProducts: plan.maxProductsPerBusiness,
            maxServices: plan.maxServicesPerBusiness,
            featuredEligible: plan.isFeaturedEligible,
            advancedAnalytics: plan.advancedAnalytics,
            isPopular: code === 'STARTER',
            features: copy.features,
          } satisfies PlanView;
        });
      }
      planRefreshAt = Date.now() + PLAN_TTL_MS;
    } catch (error) {
      console.warn('[ernexia] plans refresh failed, keeping cached defaults:', {
        message: error instanceof Error ? error.message : 'unknown',
      });
      planRefreshAt = Date.now() + 60_000;
    } finally {
      planRefreshing = false;
    }
  })();
}

export async function getPublicPlans(): Promise<PlanView[]> {
  if (!planMemo) {
    planMemo = defaultPlans();
    planRefreshAt = 0;
  }
  if (Date.now() >= planRefreshAt) refreshPlans();
  return planMemo;
}
