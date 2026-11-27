/**
 * ERNEXIA Server-Side Entitlement Engine
 * Enforces usage limits atomically across businesses, products, and services.
 */

export interface PlanConfig {
  code: string;
  name: string;
  maxBusinesses: number;
  maxProductsPerBusiness: number;
  maxServicesPerBusiness: number;
  featuredEligible: boolean;
  advancedAnalytics: boolean;
  priceMonthlyXaf: number;
  priceYearlyXaf: number;
}

export const DEFAULT_PLANS: Record<string, PlanConfig> = {
  FREE: {
    code: 'FREE',
    name: 'Free Starter Plan',
    maxBusinesses: 3,
    maxProductsPerBusiness: 5,
    maxServicesPerBusiness: 5,
    featuredEligible: false,
    advancedAnalytics: false,
    priceMonthlyXaf: 0,
    priceYearlyXaf: 0,
  },
  STARTER: {
    code: 'STARTER',
    name: 'Growth Seller',
    maxBusinesses: 5,
    maxProductsPerBusiness: 15,
    maxServicesPerBusiness: 15,
    featuredEligible: true,
    advancedAnalytics: true,
    priceMonthlyXaf: 5000,
    priceYearlyXaf: 50000,
  },
  PRO: {
    code: 'PRO',
    name: 'Premium Enterprise',
    maxBusinesses: 10,
    maxProductsPerBusiness: 50,
    maxServicesPerBusiness: 50,
    featuredEligible: true,
    advancedAnalytics: true,
    priceMonthlyXaf: 15000,
    priceYearlyXaf: 150000,
  },
};

export interface UsageSummary {
  businessesUsed: number;
  businessesMax: number;
  canCreateBusiness: boolean;
  productsUsed: number;
  productsMax: number;
  canCreateProduct: boolean;
  servicesUsed: number;
  servicesMax: number;
  canCreateService: boolean;
  activePlan: PlanConfig;
}

export function computeUsageStatus(
  planCode: string,
  businessCount: number,
  productCountForBusiness: number,
  serviceCountForBusiness: number,
): UsageSummary {
  const plan = DEFAULT_PLANS[planCode.toUpperCase()] || DEFAULT_PLANS.FREE;

  return {
    businessesUsed: businessCount,
    businessesMax: plan.maxBusinesses,
    canCreateBusiness: businessCount < plan.maxBusinesses,

    productsUsed: productCountForBusiness,
    productsMax: plan.maxProductsPerBusiness,
    canCreateProduct: productCountForBusiness < plan.maxProductsPerBusiness,

    servicesUsed: serviceCountForBusiness,
    servicesMax: plan.maxServicesPerBusiness,
    canCreateService: serviceCountForBusiness < plan.maxServicesPerBusiness,

    activePlan: plan,
  };
}

