export interface AdminOwner {
  id: string;
  email: string;
  fullName: string;
  phone: string;
}

export interface AdminBusiness {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  categorySlug: string;
  businessType: string;
  description: string;
  region: string | null;
  city: string;
  locality: string | null;
  address: string | null;
  whatsappNumber: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  status: string;
  possibleDuplicate: boolean;
  duplicateReason: string | null;
  isFeatured: boolean;
  verifiedBadge: boolean;
  sourceUrl: string | null;
  reviewedOn: string | null;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; email: string; fullName: string; phone: string };
  _count: { products: number; services: number; analyticsEvents: number };
  duplicateReviews?: AdminDuplicateReview[];
}

export interface AdminListing {
  id: string;
  businessId: string;
  title: string;
  slug: string;
  description: string;
  price?: string | number | null;
  startingPrice?: string | number | null;
  currency: string;
  imageUrl: string | null;
  status: string;
  moderationStatus: string;
  condition?: string;
  availability?: string;
  areasServed?: string | null;
  createdAt: string;
  updatedAt: string;
  business: { id: string; name: string; slug: string; ownerId: string };
}

export interface AdminProduct extends AdminListing {
  price: string | number | null;
  condition: string;
  availability: string;
}

export interface AdminService extends AdminListing {
  startingPrice: string | number | null;
  areasServed: string | null;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  _count: { businesses: number; payments: number };
}

export interface AdminDuplicateReview {
  id: string;
  businessId: string;
  matchedBusinessId: string | null;
  confidenceScore: number;
  duplicateSignals: string;
  status: string;
  reviewerNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
  business?: { id: string; name: string; city: string; ownerId: string };
}

export interface AdminPayment {
  id: string;
  orderId: string;
  sellerId: string;
  businessId: string | null;
  planId: string | null;
  amount: string | number;
  currency: string;
  provider: string;
  providerRef: string | null;
  checkoutUrl: string | null;
  status: string;
  itemType: string;
  verifiedAt: string | null;
  createdAt: string;
}

export interface AdminPlan {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthly: string | number;
  priceYearly: string | number;
  currency: string;
  maxBusinesses: number;
  maxProductsPerBusiness: number;
  maxServicesPerBusiness: number;
  isFeaturedEligible: boolean;
  advancedAnalytics: boolean;
  isPopular: boolean;
  isActive: boolean;
}

export interface AdminAdPackage {
  id: string;
  code: string;
  name: string;
  placement: string;
  priceXaf: string | number;
  durationDays: number;
  description: string;
  isActive: boolean;
}

export interface AdminCampaign {
  id: string;
  businessId: string;
  packageId: string;
  title: string;
  subtitle: string | null;
  targetCity: string | null;
  bannerUrl: string | null;
  status: string;
  impressionsCount: number;
  clicksCount: number;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  business: { id: string; name: string; slug: string };
  package: { code: string; name: string };
}

export interface AdminAuditLog {
  id: string;
  actorId: string | null;
  actorEmail: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: string | null;
  createdAt: string;
}

export interface AdminSetting {
  key: string;
  label: string;
  description: string;
  type: 'text' | 'textarea' | 'boolean' | 'number' | 'url';
  value: string;
  group: 'Discovery' | 'Support' | 'Payments' | 'Operations';
  updatedAt: string | null;
  persisted: boolean;
}

export interface AdminCategoryCount {
  slug: string;
  name: string;
  count: number;
}

export interface AdminSignalPoint {
  date: string;
  views: number;
  whatsapp: number;
  phone: number;
  website: number;
}

export interface AdminVerificationRequest {
  businessId: string;
  name: string;
  slug: string;
  city: string;
  region: string | null;
  alreadyVerified: boolean;
  owner: { email: string; fullName: string; phone: string };
  requestedAt: string | null;
  note: string;
  contactPhone: string;
  contactEmail: string;
}

export interface AdminVerificationDecision {
  businessId: string;
  name: string;
  slug: string;
  city: string;
  status: string;
  requestedAt: string | null;
  decidedAt: string | null;
  note: string;
  decisionNote: string;
  reviewer: string | null;
}

export interface AdminData {
  ok: boolean;
  admin: { id: string; email: string; fullName: string };
  stats: {
    totalBusinesses: number;
    activeBusinesses: number;
    suspendedBusinesses: number;
    pendingBusinesses: number;
    featuredBusinesses: number;
    verifiedBusinesses: number;
    totalProducts: number;
    totalServices: number;
    pendingListings: number;
    totalSellers: number;
    totalUsers: number;
    pendingDuplicates: number;
    pendingReviews: number;
    revenueXaf: number;
    pendingRevenueXaf: number;
    paidOrders: number;
    activeSubscriptions: number;
    pendingVerifications: number;
    windowDays: number;
  };
  signal: {
    totals: { views: number; whatsapp: number; phone: number; website: number };
    series: AdminSignalPoint[];
    windowDays: number;
  };
  businesses: AdminBusiness[];
  products: AdminProduct[];
  services: AdminService[];
  moderationQueue: { products: AdminProduct[]; services: AdminService[] };
  users: AdminUser[];
  duplicateQueue: AdminBusiness[];
  duplicateReviews: AdminDuplicateReview[];
  payments: AdminPayment[];
  plans: AdminPlan[];
  advertisingPackages: AdminAdPackage[];
  campaigns: AdminCampaign[];
  settings: AdminSetting[];
  categories: AdminCategoryCount[];
  geography: {
    regions: { region: string; count: number }[];
    cities: { city: string; count: number }[];
  };
  subscriptions: {
    id: string;
    status: string;
    interval: string;
    startsAt: string;
    expiresAt: string | null;
    plan: { code: string; name: string };
    seller: { email: string };
  }[];
  auditLogs: AdminAuditLog[];
  verification: {
    requests: AdminVerificationRequest[];
    decisions: AdminVerificationDecision[];
    pending: number;
  };
  generatedAt: string;
}

export type AdminModule =
  | 'overview'
  | 'businesses'
  | 'moderation'
  | 'duplicates'
  | 'verification'
  | 'plans'
  | 'payments'
  | 'advertising'
  | 'geography'
  | 'audit'
  | 'settings';
