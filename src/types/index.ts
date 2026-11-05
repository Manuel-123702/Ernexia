export type UserRole = 'visitor' | 'customer' | 'seller' | 'admin';

export type BusinessType = 'physical_shop' | 'online_only' | 'service_provider' | 'hybrid';

export type VerificationStatus = 'verified' | 'unverified' | 'pending_verification';

export type PriceType = 'exact' | 'request' | 'starting_at';

export type ListingCondition = 'new' | 'used' | 'refurbished' | 'not_applicable';

export type AvailabilityStatus = 'available' | 'temporarily_unavailable' | 'out_of_stock' | 'discontinued';

export type PublicationStatus = 'draft' | 'published' | 'archived' | 'removed';

export type ModerationStatus = 'pending_review' | 'approved' | 'flagged' | 'changes_requested' | 'restricted' | 'rejected';

export type CampaignStatus = 
  | 'draft' 
  | 'pending_payment' 
  | 'pending_payment_verification' 
  | 'pending_approval' 
  | 'approved' 
  | 'scheduled' 
  | 'active' 
  | 'paused' 
  | 'completed' 
  | 'rejected' 
  | 'cancelled';

export interface BranchLocation {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  city: string;
  region: string;
  telephone: string;
  openingHours: string;
  isPrimary: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface DeliveryDetails {
  available: boolean;
  pickupOnly: boolean;
  coverage: 'neighborhood' | 'city' | 'regional' | 'nationwide';
  coverageDetails: string;
  estimatedTime?: string;
  deliveryFeeXAF?: number;
  freeDeliveryNote?: string;
  instructions: string;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  logo: string;
  coverImage: string;
  tagline: string;
  description: string;
  businessType: BusinessType;
  categories: string[];
  verificationStatus: VerificationStatus;
  verificationBadgeDate?: string;
  whatsappNumber: string;
  telephone: string;
  email?: string;
  website?: string;
  socials?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
  branches: BranchLocation[];
  delivery: DeliveryDetails;
  rating: number;
  reviewCount: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListing {
  id: string;
  businessId: string;
  branchId?: string;
  title: string;
  slug: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  category: string;
  subcategory?: string;
  brand?: string;
  model?: string;
  sku?: string;
  priceType: PriceType;
  priceXAF?: number; // Exact amount in XAF (FCFA)
  condition: ListingCondition;
  availability: AvailabilityStatus;
  delivery: DeliveryDetails;
  specifications: Record<string, string>;
  publicationStatus: PublicationStatus;
  moderationStatus: ModerationStatus;
  moderationNotes?: string;
  isSponsored?: boolean;
  viewsCount: number;
  whatsappClicks: number;
  callClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceListing {
  id: string;
  businessId: string;
  title: string;
  slug: string;
  description: string;
  mainImage: string;
  additionalImages?: string[];
  category: string;
  priceType: PriceType;
  startingPriceXAF?: number;
  coverageAreas: string[];
  availability: AvailabilityStatus;
  contactInstructions: string;
  publicationStatus: PublicationStatus;
  moderationStatus: ModerationStatus;
  moderationNotes?: string;
  isSponsored?: boolean;
  viewsCount: number;
  whatsappClicks: number;
  callClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertisingPackage {
  id: string;
  name: string;
  description: string;
  placement: 'hero_banner' | 'top_search' | 'featured_business' | 'category_spotlight';
  priceXAF: number;
  durationDays: number;
  impressionLimit?: number;
  badgeLabel: string;
  active: boolean;
}

export interface AdvertisingCampaign {
  id: string;
  sellerId: string;
  businessId: string;
  listingId?: string; // Product or Service ID (optional)
  packageId: string;
  packageName: string;
  packagePriceXAF: number;
  durationDays: number;
  status: CampaignStatus;
  paymentMethod?: 'mtn_momo' | 'orange_money' | 'bank_transfer';
  paymentReference?: string;
  paymentProofUrl?: string;
  paymentSubmittedAt?: string;
  paymentVerifiedBy?: string;
  paymentVerifiedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  startDate?: string;
  endDate?: string;
  impressions: number;
  clicks: number;
  whatsappClicks: number;
  callClicks: number;
  createdAt: string;
}

export interface Review {
  id: string;
  businessId: string;
  listingId?: string;
  customerId: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  moderationStatus: ModerationStatus;
  sellerResponse?: {
    comment: string;
    respondedAt: string;
  };
  createdAt: string;
}

export interface ContentReport {
  id: string;
  targetType: 'listing' | 'business' | 'review';
  targetId: string;
  targetTitle: string;
  reporterEmail?: string;
  reason: 'fraud' | 'misleading' | 'incorrect_price' | 'inappropriate_image' | 'fake_review' | 'impersonation' | 'policy_violation';
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  resolvedBy?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actorEmail: string;
  targetEntity: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface CameroonRegion {
  id: string;
  name: string;
  capital: string;
  cities: {
    name: string;
    neighborhoods: string[];
  }[];
}
