export interface SellerBusiness {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  businessType: string;
  description: string;
  region?: string | null;
  city: string;
  locality?: string | null;
  address?: string | null;
  whatsappNumber: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  status: string;
  possibleDuplicate: boolean;
  isFeatured: boolean;
  verifiedBadge: boolean;
  sourceUrl?: string | null;
  reviewedOn?: string | null;
  createdAt: string;
  updatedAt: string;
  verification?: {
    businessId: string;
    status: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
    requestedAt: string | null;
    decidedAt: string | null;
    note: string;
    decisionNote: string;
    actorEmail: string | null;
  };
}

export interface SellerProduct {
  id: string;
  businessId: string;
  title: string;
  slug: string;
  description: string;
  price: number | null;
  currency: string;
  condition: string;
  availability: string;
  status: string;
  moderationStatus: string;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SellerService {
  id: string;
  businessId: string;
  title: string;
  slug: string;
  description: string;
  startingPrice: number | null;
  currency: string;
  areasServed?: string | null;
  status: string;
  moderationStatus: string;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SignalTotals {
  views: number;
  whatsapp: number;
  phone: number;
  website: number;
}

export interface SignalPoint extends SignalTotals {
  date: string;
}

export interface SellerPayment {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  itemType: string;
  provider: string;
  createdAt: string;
}

export interface SellerData {
  ok: boolean;
  seller: {
    id: string;
    email: string;
    fullName: string;
    phone: string;
    role: string;
    createdAt: string;
  };
  activeBizId: string;
  businesses: SellerBusiness[];
  products: SellerProduct[];
  services: SellerService[];
  planCode: string;
  planName: string;
  maxBusinesses: number;
  maxProducts: number;
  maxServices: number;
  featuredEligible: boolean;
  advancedAnalytics: boolean;
  subscription: {
    status: string;
    interval: string;
    expiresAt: string | null;
    startsAt: string;
  } | null;
  analytics: {
    totals: SignalTotals;
    series: SignalPoint[];
    windowDays: number;
    byBusiness: Record<string, SignalTotals>;
  };
  payments: SellerPayment[];
}

export type SellerTab =
  | 'overview'
  | 'businesses'
  | 'products'
  | 'services'
  | 'verification'
  | 'analytics'
  | 'plan'
  | 'account';
