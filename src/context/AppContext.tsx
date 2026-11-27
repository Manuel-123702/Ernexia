import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  Business,
  ProductListing,
  ServiceListing,
  AdvertisingPackage,
  AdvertisingCampaign,
  Review,
  ContentReport,
  AuditLog,
  ModerationStatus,
  CampaignStatus
} from '../types';
import {
  INITIAL_BUSINESSES,
  INITIAL_PRODUCTS,
  INITIAL_SERVICES,
  INITIAL_AD_PACKAGES,
  INITIAL_CAMPAIGNS,
  INITIAL_REVIEWS
} from '../data/initialData';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeSellerBusinessId: string;
  setActiveSellerBusinessId: (id: string) => void;
  
  // Navigation / Views
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  selectedCity: string;
  setSelectedCity: (c: string) => void;
  selectedNeighborhood: string;
  setSelectedNeighborhood: (n: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedPriceType: string;
  setSelectedPriceType: (p: string) => void;
  selectedDeliveryFilter: string;
  setSelectedDeliveryFilter: (d: string) => void;
  viewMode: 'list' | 'map';
  setViewMode: (v: 'list' | 'map') => void;

  // Active Modals / Details
  activeDetailItem: { type: 'product' | 'service'; item: ProductListing | ServiceListing } | null;
  setActiveDetailItem: (item: { type: 'product' | 'service'; item: ProductListing | ServiceListing } | null) => void;
  activeDetailBusiness: Business | null;
  setActiveDetailBusiness: (biz: Business | null) => void;
  activeReportModal: { type: 'listing' | 'business'; id: string; title: string } | null;
  setActiveReportModal: (val: { type: 'listing' | 'business'; id: string; title: string } | null) => void;

  // Data Collections
  businesses: Business[];
  products: ProductListing[];
  services: ServiceListing[];
  adPackages: AdvertisingPackage[];
  campaigns: AdvertisingCampaign[];
  reviews: Review[];
  reports: ContentReport[];
  auditLogs: AuditLog[];
  favoriteProductIds: string[];
  favoriteBusinessIds: string[];
  followedBusinessIds: string[];

  // Actions
  recordContactClick: (channel: 'whatsapp' | 'call', listingOrBizId: string, contextName?: string) => void;
  toggleFavoriteProduct: (id: string) => void;
  toggleFavoriteBusiness: (id: string) => void;
  toggleFollowBusiness: (id: string) => void;
  submitReview: (businessId: string, rating: number, comment: string, customerName?: string, listingId?: string) => void;
  respondToReview: (reviewId: string, replyText: string) => void;
  submitReport: (targetType: 'listing' | 'business' | 'review', targetId: string, targetTitle: string, reason: any, details: string) => void;

  // Seller CRUD
  createProductListing: (product: Omit<ProductListing, 'id' | 'viewsCount' | 'whatsappClicks' | 'callClicks' | 'createdAt' | 'updatedAt'>) => void;
  updateProductListing: (id: string, updates: Partial<ProductListing>) => void;
  deleteProductListing: (id: string) => void;
  createServiceListing: (service: Omit<ServiceListing, 'id' | 'viewsCount' | 'whatsappClicks' | 'callClicks' | 'createdAt' | 'updatedAt'>) => void;
  updateServiceListing: (id: string, updates: Partial<ServiceListing>) => void;
  deleteServiceListing: (id: string) => void;
  createBusinessProfile: (biz: Omit<Business, 'id' | 'rating' | 'reviewCount' | 'createdAt' | 'updatedAt'>) => void;
  updateBusinessProfile: (id: string, updates: Partial<Business>) => void;

  // Advertising Flow
  createCampaign: (data: { businessId: string; packageId: string; listingId?: string; paymentMethod: 'mtn_momo' | 'orange_money' | 'bank_transfer'; paymentReference: string }) => void;
  verifyCampaignPayment: (campaignId: string, verified: boolean) => void;
  approveCampaign: (campaignId: string, approved: boolean) => void;

  // Moderation Flow
  updateListingModeration: (id: string, type: 'product' | 'service', status: ModerationStatus, notes?: string) => void;
  verifyBusinessBadge: (businessId: string, verified: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('visitor');
  const [activeSellerBusinessId, setActiveSellerBusinessId] = useState<string>('biz_ktech');
  
  // Navigation & Filtering
  const [activeTab, setActiveTab] = useState<string>('discover');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('Littoral');
  const [selectedCity, setSelectedCity] = useState<string>('Douala');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPriceType, setSelectedPriceType] = useState<string>('all');
  const [selectedDeliveryFilter, setSelectedDeliveryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Modals & Details
  const [activeDetailItem, setActiveDetailItem] = useState<{ type: 'product' | 'service'; item: ProductListing | ServiceListing } | null>(null);
  const [activeDetailBusiness, setActiveDetailBusiness] = useState<Business | null>(null);
  const [activeReportModal, setActiveReportModal] = useState<{ type: 'listing' | 'business'; id: string; title: string } | null>(null);

  // Stored state with local storage fallback
  const [businesses, setBusinesses] = useState<Business[]>(() => {
    const saved = localStorage.getItem('ernexia_businesses');
    return saved ? JSON.parse(saved) : INITIAL_BUSINESSES;
  });

  const [products, setProducts] = useState<ProductListing[]>(() => {
    const saved = localStorage.getItem('ernexia_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [services, setServices] = useState<ServiceListing[]>(() => {
    const saved = localStorage.getItem('ernexia_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [adPackages] = useState<AdvertisingPackage[]>(INITIAL_AD_PACKAGES);

  const [campaigns, setCampaigns] = useState<AdvertisingCampaign[]>(() => {
    const saved = localStorage.getItem('ernexia_campaigns');
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('ernexia_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  const [reports, setReports] = useState<ContentReport[]>([
    {
      id: 'rep_1',
      targetType: 'listing',
      targetId: 'prod_dell_xps',
      targetTitle: 'Dell XPS 15 9530',
      reporterEmail: 'buyer_audit@yahoo.fr',
      reason: 'incorrect_price',
      details: 'Please confirm if stock is physically in Douala or requires overseas import wait time.',
      status: 'pending',
      createdAt: '2026-11-03T14:10:00Z'
    }
  ]);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: 'log_1',
      action: 'PAYMENT_VERIFIED',
      actorEmail: 'finance_manager@ernexia.cm',
      targetEntity: 'AdvertisingPayment',
      targetId: 'camp_101',
      details: 'Confirmed 25,000 XAF via MTN MoMo Ref: MOMO-CMR-981245001-XAF',
      timestamp: '2026-11-01T09:15:00Z'
    },
    {
      id: 'log_2',
      action: 'CAMPAIGN_ACTIVATED',
      actorEmail: 'ad_manager@ernexia.cm',
      targetEntity: 'AdvertisingCampaign',
      targetId: 'camp_101',
      details: 'Activated Top Search placement for K-Tech Electronics Douala',
      timestamp: '2026-11-01T10:00:00Z'
    }
  ]);

  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>(['prod_macbook_m3']);
  const [favoriteBusinessIds, setFavoriteBusinessIds] = useState<string[]>(['biz_ktech']);
  const [followedBusinessIds, setFollowedBusinessIds] = useState<string[]>(['biz_ktech', 'biz_eclat_couture']);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('ernexia_businesses', JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    localStorage.setItem('ernexia_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('ernexia_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('ernexia_campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem('ernexia_reviews', JSON.stringify(reviews));
  }, [reviews]);

  // Actions
  const recordContactClick = (channel: 'whatsapp' | 'call', listingOrBizId: string, contextName?: string) => {
    // 1. Update product if matching
    setProducts(prev =>
      prev.map(p =>
        p.id === listingOrBizId
          ? {
              ...p,
              whatsappClicks: channel === 'whatsapp' ? p.whatsappClicks + 1 : p.whatsappClicks,
              callClicks: channel === 'call' ? p.callClicks + 1 : p.callClicks
            }
          : p
      )
    );

    // 2. Update service if matching
    setServices(prev =>
      prev.map(s =>
        s.id === listingOrBizId
          ? {
              ...s,
              whatsappClicks: channel === 'whatsapp' ? s.whatsappClicks + 1 : s.whatsappClicks,
              callClicks: channel === 'call' ? s.callClicks + 1 : s.callClicks
            }
          : s
      )
    );

    // 3. Update campaign metrics if listing or business matches
    setCampaigns(prev =>
      prev.map(c =>
        c.status === 'active' && (c.listingId === listingOrBizId || c.businessId === listingOrBizId)
          ? {
              ...c,
              whatsappClicks: channel === 'whatsapp' ? c.whatsappClicks + 1 : c.whatsappClicks,
              callClicks: channel === 'call' ? c.callClicks + 1 : c.callClicks
            }
          : c
      )
    );
  };

  const toggleFavoriteProduct = (id: string) => {
    setFavoriteProductIds(prev =>
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const toggleFavoriteBusiness = (id: string) => {
    setFavoriteBusinessIds(prev =>
      prev.includes(id) ? prev.filter(bId => bId !== id) : [...prev, id]
    );
  };

  const toggleFollowBusiness = (id: string) => {
    setFollowedBusinessIds(prev =>
      prev.includes(id) ? prev.filter(bId => bId !== id) : [...prev, id]
    );
  };

  const submitReview = (businessId: string, rating: number, comment: string, customerName = 'Marie-Claire Ngo', listingId?: string) => {
    const newRev: Review = {
      id: `rev_${Date.now()}`,
      businessId,
      listingId,
      customerId: 'cust_marie',
      customerName,
      rating,
      comment,
      moderationStatus: 'approved',
      createdAt: new Date().toISOString()
    };
    setReviews(prev => [newRev, ...prev]);

    // Recalculate business rating
    setBusinesses(prev =>
      prev.map(b => {
        if (b.id === businessId) {
          const relevantRevs = [newRev, ...reviews.filter(r => r.businessId === businessId)];
          const avg = relevantRevs.reduce((acc, r) => acc + r.rating, 0) / relevantRevs.length;
          return {
            ...b,
            rating: Number(avg.toFixed(1)),
            reviewCount: relevantRevs.length
          };
        }
        return b;
      })
    );
  };

  const respondToReview = (reviewId: string, replyText: string) => {
    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId
          ? {
              ...r,
              sellerResponse: {
                comment: replyText,
                respondedAt: new Date().toISOString()
              }
            }
          : r
      )
    );
  };

  const submitReport = (
    targetType: 'listing' | 'business' | 'review',
    targetId: string,
    targetTitle: string,
    reason: any,
    details: string
  ) => {
    const newRep: ContentReport = {
      id: `rep_${Date.now()}`,
      targetType,
      targetId,
      targetTitle,
      reporterEmail: role === 'customer' ? 'marie.ngo@gmail.com' : 'public.visitor@gmail.com',
      reason,
      details,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setReports(prev => [newRep, ...prev]);
  };

  // Seller CRUD
  const createProductListing = (productData: Omit<ProductListing, 'id' | 'viewsCount' | 'whatsappClicks' | 'callClicks' | 'createdAt' | 'updatedAt'>) => {
    const newProd: ProductListing = {
      ...productData,
      id: `prod_${Date.now()}`,
      viewsCount: 0,
      whatsappClicks: 0,
      callClicks: 0,
      moderationStatus: 'pending_review', // SRS requirement: Newly published listings are flagged for subsequent moderation!
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setProducts(prev => [newProd, ...prev]);

    // Log action
    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: 'PRODUCT_CREATED',
        actorEmail: 'seller_emmanuel@ernexia.cm',
        targetEntity: 'ProductListing',
        targetId: newProd.id,
        details: `Published "${newProd.title}" under business ${newProd.businessId}. Status: Pending Review`,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const updateProductListing = (id: string, updates: Partial<ProductListing>) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      )
    );
  };

  const deleteProductListing = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const createServiceListing = (serviceData: Omit<ServiceListing, 'id' | 'viewsCount' | 'whatsappClicks' | 'callClicks' | 'createdAt' | 'updatedAt'>) => {
    const newServ: ServiceListing = {
      ...serviceData,
      id: `serv_${Date.now()}`,
      viewsCount: 0,
      whatsappClicks: 0,
      callClicks: 0,
      moderationStatus: 'pending_review',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setServices(prev => [newServ, ...prev]);

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: 'SERVICE_CREATED',
        actorEmail: 'seller_emmanuel@ernexia.cm',
        targetEntity: 'ServiceListing',
        targetId: newServ.id,
        details: `Published service "${newServ.title}" under business ${newServ.businessId}`,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const updateServiceListing = (id: string, updates: Partial<ServiceListing>) => {
    setServices(prev =>
      prev.map(s =>
        s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
      )
    );
  };

  const deleteServiceListing = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  const createBusinessProfile = (bizData: Omit<Business, 'id' | 'rating' | 'reviewCount' | 'createdAt' | 'updatedAt'>) => {
    const newBiz: Business = {
      ...bizData,
      id: `biz_${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setBusinesses(prev => [newBiz, ...prev]);
    setActiveSellerBusinessId(newBiz.id);
  };

  const updateBusinessProfile = (id: string, updates: Partial<Business>) => {
    setBusinesses(prev =>
      prev.map(b =>
        b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
      )
    );
  };

  // Advertising Flow
  const createCampaign = (data: {
    businessId: string;
    packageId: string;
    listingId?: string;
    paymentMethod: 'mtn_momo' | 'orange_money' | 'bank_transfer';
    paymentReference: string;
  }) => {
    const pkg = adPackages.find(p => p.id === data.packageId);
    if (!pkg) return;

    const newCamp: AdvertisingCampaign = {
      id: `camp_${Date.now()}`,
      sellerId: 'seller_emmanuel',
      businessId: data.businessId,
      listingId: data.listingId,
      packageId: pkg.id,
      packageName: pkg.name,
      packagePriceXAF: pkg.priceXAF,
      durationDays: pkg.durationDays,
      status: 'pending_payment_verification', // SRS requirement: Proof of payment is submitted and awaits Finance verification!
      paymentMethod: data.paymentMethod,
      paymentReference: data.paymentReference,
      paymentSubmittedAt: new Date().toISOString(),
      impressions: 0,
      clicks: 0,
      whatsappClicks: 0,
      callClicks: 0,
      createdAt: new Date().toISOString()
    };
    setCampaigns(prev => [newCamp, ...prev]);

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: 'CAMPAIGN_PAYMENT_SUBMITTED',
        actorEmail: 'seller_emmanuel@ernexia.cm',
        targetEntity: 'AdvertisingCampaign',
        targetId: newCamp.id,
        details: `Submitted payment ref ${data.paymentReference} for ${pkg.name} (${pkg.priceXAF.toLocaleString()} XAF)`,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const verifyCampaignPayment = (campaignId: string, verified: boolean) => {
    setCampaigns(prev =>
      prev.map(c => {
        if (c.id === campaignId) {
          const nextStatus: CampaignStatus = verified ? 'pending_approval' : 'rejected';
          return {
            ...c,
            status: nextStatus,
            paymentVerifiedBy: 'finance_manager@ernexia.cm',
            paymentVerifiedAt: new Date().toISOString()
          };
        }
        return c;
      })
    );

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: verified ? 'PAYMENT_VERIFIED_SUCCESS' : 'PAYMENT_REJECTED',
        actorEmail: 'finance_manager@ernexia.cm',
        targetEntity: 'AdvertisingCampaign',
        targetId: campaignId,
        details: verified ? 'Verified MTN MoMo / Orange Money bank transaction settlement.' : 'Payment settlement could not be validated.',
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const approveCampaign = (campaignId: string, approved: boolean) => {
    setCampaigns(prev =>
      prev.map(c => {
        if (c.id === campaignId) {
          const nextStatus: CampaignStatus = approved ? 'active' : 'rejected';
          const now = new Date();
          const endDate = new Date(now.getTime() + c.durationDays * 24 * 60 * 60 * 1000);
          return {
            ...c,
            status: nextStatus,
            approvedBy: 'ad_manager@ernexia.cm',
            approvedAt: now.toISOString(),
            startDate: approved ? now.toISOString() : undefined,
            endDate: approved ? endDate.toISOString() : undefined
          };
        }
        return c;
      })
    );

    // If campaign is for a product/service, flag it as isSponsored!
    const camp = campaigns.find(c => c.id === campaignId);
    if (camp && camp.listingId && approved) {
      setProducts(prev =>
        prev.map(p => (p.id === camp.listingId ? { ...p, isSponsored: true } : p))
      );
      setServices(prev =>
        prev.map(s => (s.id === camp.listingId ? { ...s, isSponsored: true } : s))
      );
    }

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: approved ? 'CAMPAIGN_ACTIVATED' : 'CAMPAIGN_REJECTED',
        actorEmail: 'ad_manager@ernexia.cm',
        targetEntity: 'AdvertisingCampaign',
        targetId: campaignId,
        details: approved ? 'Advertising Manager reviewed copy & scheduled live ad serving.' : 'Campaign rejected due to policy breach.',
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  // Moderation
  const updateListingModeration = (
    id: string,
    type: 'product' | 'service',
    status: ModerationStatus,
    notes?: string
  ) => {
    if (type === 'product') {
      setProducts(prev =>
        prev.map(p =>
          p.id === id ? { ...p, moderationStatus: status, moderationNotes: notes } : p
        )
      );
    } else {
      setServices(prev =>
        prev.map(s =>
          s.id === id ? { ...s, moderationStatus: status, moderationNotes: notes } : s
        )
      );
    }

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: `MODERATION_${status.toUpperCase()}`,
        actorEmail: 'moderator@ernexia.cm',
        targetEntity: type === 'product' ? 'ProductListing' : 'ServiceListing',
        targetId: id,
        details: `Updated moderation status to ${status}. Notes: ${notes || 'Standard policy review'}`,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const verifyBusinessBadge = (businessId: string, verified: boolean) => {
    setBusinesses(prev =>
      prev.map(b =>
        b.id === businessId
          ? {
              ...b,
              verificationStatus: verified ? 'verified' : 'unverified',
              verificationBadgeDate: verified ? new Date().toISOString().split('T')[0] : undefined
            }
          : b
      )
    );

    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        action: verified ? 'BUSINESS_VERIFIED' : 'BUSINESS_UNVERIFIED',
        actorEmail: 'seller_manager@ernexia.cm',
        targetEntity: 'Business',
        targetId: businessId,
        details: verified ? 'Confirmed commercial registry (RCCM) and physical address in Douala.' : 'Revoked verification status.',
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        activeSellerBusinessId,
        setActiveSellerBusinessId,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        selectedRegion,
        setSelectedRegion,
        selectedCity,
        setSelectedCity,
        selectedNeighborhood,
        setSelectedNeighborhood,
        selectedCategory,
        setSelectedCategory,
        selectedPriceType,
        setSelectedPriceType,
        selectedDeliveryFilter,
        setSelectedDeliveryFilter,
        viewMode,
        setViewMode,
        activeDetailItem,
        setActiveDetailItem,
        activeDetailBusiness,
        setActiveDetailBusiness,
        activeReportModal,
        setActiveReportModal,
        businesses,
        products,
        services,
        adPackages,
        campaigns,
        reviews,
        reports,
        auditLogs,
        favoriteProductIds,
        favoriteBusinessIds,
        followedBusinessIds,
        recordContactClick,
        toggleFavoriteProduct,
        toggleFavoriteBusiness,
        toggleFollowBusiness,
        submitReview,
        respondToReview,
        submitReport,
        createProductListing,
        updateProductListing,
        deleteProductListing,
        createServiceListing,
        updateServiceListing,
        deleteServiceListing,
        createBusinessProfile,
        updateBusinessProfile,
        createCampaign,
        verifyCampaignPayment,
        approveCampaign,
        updateListingModeration,
        verifyBusinessBadge
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
