import {
  Business,
  ProductListing,
  ServiceListing,
  AdvertisingPackage,
  AdvertisingCampaign,
  Review,
  CameroonRegion
} from '../types';

export const CAMEROON_REGIONS: CameroonRegion[] = [
  {
    id: 'littoral',
    name: 'Littoral',
    capital: 'Douala',
    cities: [
      {
        name: 'Douala',
        neighborhoods: [
          'Akwa',
          'Bonanjo',
          'Bonapriso',
          'Deido',
          'Bali',
          'Makepe',
          'Bonamoussadi',
          'Logpom',
          'Bepanda',
          'New Bell',
          'Ndokoti',
          'Yassa'
        ]
      },
      {
        name: 'Edéa',
        neighborhoods: ['Centre Administratif', 'Pongo', 'Ekite']
      }
    ]
  },
  {
    id: 'centre',
    name: 'Centre',
    capital: 'Yaoundé',
    cities: [
      {
        name: 'Yaoundé',
        neighborhoods: ['Bastos', 'Omnisports', 'Centre-ville', 'Tsinga', 'Essos', 'Mendong', 'Biyem-Assi', 'Nlongkak']
      }
    ]
  },
  {
    id: 'west',
    name: 'West',
    capital: 'Bafoussam',
    cities: [
      {
        name: 'Bafoussam',
        neighborhoods: ['Djeleng', 'Tamja', 'Haoussa', 'Banengo']
      }
    ]
  },
  {
    id: 'southwest',
    name: 'South-West',
    capital: 'Buea',
    cities: [
      {
        name: 'Buea',
        neighborhoods: ['Molyko', 'Clerks Quarters', 'Great Soppo', 'Federal Quarters']
      },
      {
        name: 'Limbe',
        neighborhoods: ['Down Beach', 'Bota', 'Half Mile', 'Isokolo']
      }
    ]
  },
  {
    id: 'northwest',
    name: 'North-West',
    capital: 'Bamenda',
    cities: [
      {
        name: 'Bamenda',
        neighborhoods: ['Commercial Avenue', 'Up Station', 'Nkwen', 'Mankon']
      }
    ]
  },
  {
    id: 'north',
    name: 'North',
    capital: 'Garoua',
    cities: [
      {
        name: 'Garoua',
        neighborhoods: ['Plateau', 'Lainde', 'Marouare']
      }
    ]
  },
  {
    id: 'farnorth',
    name: 'Far North',
    capital: 'Maroua',
    cities: [
      {
        name: 'Maroua',
        neighborhoods: ['Domayo', 'Hardande', 'Dugoi']
      }
    ]
  },
  {
    id: 'adamawa',
    name: 'Adamawa',
    capital: 'Ngaoundéré',
    cities: [
      {
        name: 'Ngaoundéré',
        neighborhoods: ['Baladji', 'Bamyanga', 'Sabongari']
      }
    ]
  },
  {
    id: 'east',
    name: 'East',
    capital: 'Bertoua',
    cities: [
      {
        name: 'Bertoua',
        neighborhoods: ['Mokolo', 'Tigaza', 'Kpokolota']
      }
    ]
  },
  {
    id: 'south',
    name: 'South',
    capital: 'Ebolowa',
    cities: [
      {
        name: 'Kribi',
        neighborhoods: ['Mpangou', 'Dombé', 'Grand Batanga', 'Zaïre']
      },
      {
        name: 'Ebolowa',
        neighborhoods: ['Centre Urbain', 'Mvam-Essakoe', 'Angale']
      }
    ]
  }
];

export const PRODUCT_CATEGORIES = [
  'Electronics & Computers',
  'Fashion & Luxury Apparel',
  'Construction & Hardware',
  'Home & Interior Décor',
  'Agro-Food & Natural Produce',
  'Automobiles & Parts',
  'Beauty, Cosmetics & Wellness'
];

export const SERVICE_CATEGORIES = [
  'Architecture & Engineering',
  'Logistics, Customs & Freight',
  'IT, Software & Cybersecurity',
  'Legal & Financial Advisory',
  'Solar Energy & Electrical',
  'Events, Catering & Decor',
  'Automotive Repair & Fleet'
];

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'biz_ktech',
    ownerId: 'seller_emmanuel',
    name: 'K-Tech Electronics Douala',
    slug: 'k-tech-electronics-douala',
    logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
    coverImage: '/src/assets/images/featured_electronics_douala_1793883025963.jpg',
    tagline: 'Authorized Premium Tech & Computing Hardware in Akwa',
    description: 'Premier distributor of professional computing equipment, genuine Apple devices, certified Dell workstations, and networking systems for Cameroonian enterprises and tech professionals.',
    businessType: 'physical_shop',
    categories: ['Electronics & Computers'],
    verificationStatus: 'verified',
    verificationBadgeDate: '2026-01-15',
    whatsappNumber: '+237677981245',
    telephone: '+237233425510',
    email: 'contact@ktech-douala.cm',
    website: 'https://ktech-douala.cm',
    socials: {
      facebook: 'https://facebook.com/ktechdouala',
      linkedin: 'https://linkedin.com/company/ktech-douala'
    },
    branches: [
      {
        id: 'branch_ktech_akwa',
        name: 'Akwa Flagship Showroom',
        address: '84 Boulevard de la Liberté, opposite Direction MTN',
        neighborhood: 'Akwa',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237677981245',
        openingHours: 'Mon - Sat: 08:30 - 18:30',
        isPrimary: true,
        coordinates: { lat: 4.0511, lng: 9.7085 }
      },
      {
        id: 'branch_ktech_bonanjo',
        name: 'Bonanjo Corporate Branch',
        address: 'Rue Ivy, Immeuble Horizon 2nd Floor',
        neighborhood: 'Bonanjo',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237233425510',
        openingHours: 'Mon - Fri: 08:00 - 17:30',
        isPrimary: false,
        coordinates: { lat: 4.0435, lng: 9.6890 }
      }
    ],
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Same-day express delivery across Douala (Akwa, Bonapriso, Makepe). 24h dispatch to Yaoundé, Bafoussam, Kribi via VIP bus agencies.',
      estimatedTime: '2 - 4 hours within Douala',
      deliveryFeeXAF: 2500,
      freeDeliveryNote: 'Free express delivery within Douala for orders above 300,000 XAF',
      instructions: 'Pay directly on delivery or via MTN MoMo / Orange Money upon inspection.'
    },
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-11-01T10:00:00Z'
  },
  {
    id: 'biz_wouri_logistics',
    ownerId: 'seller_emmanuel', // SAME SELLER TO TEST MULTI-BUSINESS!
    name: 'Wouri Maritime & Express Freight',
    slug: 'wouri-maritime-express-freight',
    logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
    coverImage: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg',
    tagline: 'Port Transit, Customs Brokerage & Inland Heavy Freight',
    description: 'Accredited forwarding and customs clearance agents operating at Douala Autonomous Port (PAD) and Kribi Deep Seaport. Specialized in container transit, mining logistics, and CEMAC border corridors.',
    businessType: 'service_provider',
    categories: ['Logistics, Customs & Freight'],
    verificationStatus: 'verified',
    verificationBadgeDate: '2026-02-01',
    whatsappNumber: '+237699112233',
    telephone: '+237233431190',
    email: 'transit@wourilogistics.cm',
    website: 'https://wourilogistics.cm',
    branches: [
      {
        id: 'branch_wouri_bonanjo',
        name: 'Douala Port Liaison Office',
        address: 'Avenue Général de Gaulle, Port Zone B',
        neighborhood: 'Bonanjo',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237699112233',
        openingHours: 'Mon - Fri: 07:30 - 18:00',
        isPrimary: true,
        coordinates: { lat: 4.0410, lng: 9.6845 }
      }
    ],
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Door-to-door transit to all CEMAC destinations: Douala, Yaoundé, Garoua, N’Djamena, Bangui.',
      instructions: 'Direct service quotation issued within 2 hours of packing list review.'
    },
    rating: 4.8,
    reviewCount: 19,
    featured: true,
    createdAt: '2026-02-01T09:00:00Z',
    updatedAt: '2026-10-25T11:00:00Z'
  },
  {
    id: 'biz_eclat_couture',
    ownerId: 'seller_sarah',
    name: 'Éclat Haute Couture & Ateliers',
    slug: 'eclat-haute-couture-ateliers',
    logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
    coverImage: '/src/assets/images/featured_fashion_boutique_1793883027238.jpg',
    tagline: 'Modern African Luxury, Bespoke Tailoring & Royal Toghu',
    description: 'Renowned fashion maison crafting bespoke executive suits, ceremonial evening gowns, and contemporary Toghu embroidery crafted by Cameroon’s finest artisanal weavers.',
    businessType: 'hybrid',
    categories: ['Fashion & Luxury Apparel'],
    verificationStatus: 'verified',
    verificationBadgeDate: '2026-03-12',
    whatsappNumber: '+237655443322',
    telephone: '+237233428800',
    email: 'atelier@eclatcouture.cm',
    branches: [
      {
        id: 'branch_eclat_bonapriso',
        name: 'Bonapriso Maison & Salon',
        address: 'Rue Koloko, Quartier Résidentiel',
        neighborhood: 'Bonapriso',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237655443322',
        openingHours: 'Tue - Sat: 09:30 - 19:30',
        isPrimary: true,
        coordinates: { lat: 4.0321, lng: 9.6995 }
      }
    ],
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Courier delivery in luxury protective garment bags across Douala and international express shipping via DHL.',
      estimatedTime: '24 hours for in-stock, 7 days for bespoke tailoring',
      deliveryFeeXAF: 3000,
      instructions: 'Private fitting sessions can be booked directly via WhatsApp.'
    },
    rating: 5.0,
    reviewCount: 42,
    featured: true,
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-11-03T14:00:00Z'
  },
  {
    id: 'biz_bastos_arch',
    ownerId: 'seller_alain',
    name: 'Bastos Architecture & Civil Works',
    slug: 'bastos-architecture-civil-works',
    logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
    coverImage: '/src/assets/images/featured_service_consulting_1793883026134.jpg',
    tagline: 'Sustainable Commercial Design & BIM Engineering',
    description: 'Chartered architectural studio registered with the National Order of Cameroonian Architects (ONAC). Designing resilient office towers, industrial logistics warehouses, and high-end residential estates.',
    businessType: 'service_provider',
    categories: ['Architecture & Engineering'],
    verificationStatus: 'verified',
    verificationBadgeDate: '2026-04-10',
    whatsappNumber: '+237670889900',
    telephone: '+237222214433',
    email: 'studio@bastosarch.cm',
    branches: [
      {
        id: 'branch_bastos_yaounde',
        name: 'Yaoundé Head Studio',
        address: 'Rue de la Résidence, Bastos',
        neighborhood: 'Bastos',
        city: 'Yaoundé',
        region: 'Centre',
        telephone: '+237222214433',
        openingHours: 'Mon - Fri: 08:00 - 17:00',
        isPrimary: true,
        coordinates: { lat: 3.8931, lng: 11.5122 }
      },
      {
        id: 'branch_bastos_douala',
        name: 'Douala Project Desk',
        address: 'Boulevard de la Liberté, Akwa',
        neighborhood: 'Akwa',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237670889900',
        openingHours: 'Mon - Fri: 08:30 - 16:30',
        isPrimary: false,
        coordinates: { lat: 4.0520, lng: 9.7090 }
      }
    ],
    delivery: {
      available: false,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'On-site technical supervision in Littoral, Centre, and West regions.',
      instructions: 'Initial project consultation conducted via WhatsApp video or studio visit.'
    },
    rating: 4.9,
    reviewCount: 14,
    featured: false,
    createdAt: '2026-04-01T08:00:00Z',
    updatedAt: '2026-10-18T16:00:00Z'
  },
  {
    id: 'biz_penja_organic',
    ownerId: 'seller_therese',
    name: 'Sawa Agro-Export & Spices',
    slug: 'sawa-agro-export-spices',
    logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
    coverImage: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg',
    tagline: 'Certified Penja Pepper (PGI), Pure Cocoa Butter & Premium Spices',
    description: 'Direct producer and certified exporter of volcanic Penja Pepper (white, black, and green), raw single-origin cocoa beans, and dry ginger sourced directly from cooperatives in Moungo.',
    businessType: 'physical_shop',
    categories: ['Agro-Food & Natural Produce'],
    verificationStatus: 'verified',
    whatsappNumber: '+237699334455',
    telephone: '+237233401234',
    branches: [
      {
        id: 'branch_penja_deido',
        name: 'Deido Wholesale & Retail Depot',
        address: 'Rue de la Joie, Carrefour Agip',
        neighborhood: 'Deido',
        city: 'Douala',
        region: 'Littoral',
        telephone: '+237699334455',
        openingHours: 'Mon - Sat: 07:30 - 18:00',
        isPrimary: true,
        coordinates: { lat: 4.0620, lng: 9.7150 }
      }
    ],
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Direct courier delivery in Douala and freight to all 10 regional capitals.',
      deliveryFeeXAF: 1500,
      instructions: 'Bulk packaging available for restaurants, hotels, and retail distributors.'
    },
    rating: 4.7,
    reviewCount: 27,
    featured: false,
    createdAt: '2026-05-15T09:00:00Z',
    updatedAt: '2026-10-20T12:00:00Z'
  }
];

export const INITIAL_PRODUCTS: ProductListing[] = [
  {
    id: 'prod_macbook_m3',
    businessId: 'biz_ktech',
    branchId: 'branch_ktech_akwa',
    title: 'Apple MacBook Pro 16" (M3 Max, 36GB RAM, 1TB SSD) - Space Black',
    slug: 'apple-macbook-pro-16-m3-max-space-black',
    description: 'Factory sealed genuine Apple international warranty. 16-core CPU, 40-core GPU, Liquid Retina XDR display with ProMotion 120Hz. Ideal for video editors, 3D animators, and software engineers in Cameroon.',
    mainImage: '/src/assets/images/featured_electronics_douala_1793883025963.jpg',
    additionalImages: [
      '/src/assets/images/featured_electronics_douala_1793883025963.jpg'
    ],
    category: 'Electronics & Computers',
    subcategory: 'Laptops & Workstations',
    brand: 'Apple',
    model: 'MacBook Pro 16" 2024 M3 Max',
    sku: 'KTECH-MBP16-M3M-BLK',
    priceType: 'exact',
    priceXAF: 2450000,
    condition: 'new',
    availability: 'available',
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Hand delivered in Douala under 3 hours. Sent by guarantee package to Yaoundé, Bafoussam, Buea.',
      freeDeliveryNote: 'Complimentary high-speed laptop sleeve + free delivery across Douala',
      instructions: 'Physical verification and invoice provided before final transfer.'
    },
    specifications: {
      'Processor': 'Apple M3 Max 16-Core',
      'Memory': '36GB Unified RAM',
      'Storage': '1TB NVMe SuperFast SSD',
      'Display': '16.2" Liquid Retina XDR 3456x2234',
      'Keyboard': 'QWERTY English / French layout available',
      'Warranty': '1 Year Apple Official Warranty'
    },
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: true,
    viewsCount: 1420,
    whatsappClicks: 114,
    callClicks: 38,
    createdAt: '2026-02-10T10:00:00Z',
    updatedAt: '2026-11-04T09:00:00Z'
  },
  {
    id: 'prod_dell_xps',
    businessId: 'biz_ktech',
    branchId: 'branch_ktech_akwa',
    title: 'Dell XPS 15 9530 OLED (Intel Core i9-13900H, 32GB RAM, RTX 4070)',
    slug: 'dell-xps-15-9530-oled-rtx4070',
    description: 'High-performance ultrabook featuring 3.5K OLED InfinityEdge touch display, machined aluminum chassis, and NVIDIA Studio drivers for CAD, civil engineering, and graphic rendering.',
    mainImage: '/src/assets/images/featured_electronics_douala_1793883025963.jpg',
    additionalImages: [],
    category: 'Electronics & Computers',
    subcategory: 'Laptops & Workstations',
    brand: 'Dell',
    model: 'XPS 15 9530',
    sku: 'KTECH-XPS15-i9',
    priceType: 'exact',
    priceXAF: 1650000,
    condition: 'new',
    availability: 'available',
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Express dispatch from Akwa showroom.',
      deliveryFeeXAF: 2000,
      instructions: 'Inspection allowed at showroom.'
    },
    specifications: {
      'Processor': 'Intel Core i9-13900H 14 Cores',
      'Graphics': 'NVIDIA GeForce RTX 4070 8GB GDDR6',
      'RAM': '32GB DDR5 4800MHz',
      'Display': '15.6" 3.5K (3456 x 2160) OLED Touch'
    },
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: false,
    viewsCount: 890,
    whatsappClicks: 62,
    callClicks: 19,
    createdAt: '2026-03-01T11:00:00Z',
    updatedAt: '2026-11-02T15:00:00Z'
  },
  {
    id: 'prod_toghu_royal',
    businessId: 'biz_eclat_couture',
    branchId: 'branch_eclat_bonapriso',
    title: 'Bespoke Royal Bamenda Toghu Ceremony Ensemble - Hand Embroidered',
    slug: 'bespoke-royal-bamenda-toghu-ceremony-ensemble',
    description: 'Heritage masterwork woven on heavyweight pure black velvet with gold and royal scarlet silk threading. Custom-tailored to client body measurements for gala receptions, traditional weddings, and diplomatic summits.',
    mainImage: '/src/assets/images/featured_fashion_boutique_1793883027238.jpg',
    additionalImages: [],
    category: 'Fashion & Luxury Apparel',
    subcategory: 'Traditional & Formal Wear',
    brand: 'Éclat Heritage',
    priceType: 'request', // Demonstration of "Price on request" requirement!
    condition: 'new',
    availability: 'available',
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Private delivery in custom garment trunk.',
      instructions: 'Price provided upon selection of embroidery density and fabric tier.'
    },
    specifications: {
      'Fabric': 'Premium Grade Cotton Velvet & Silk Thread',
      'Embroidery': '100% Hand-stitched Grassfields geometric motif',
      'Production Time': '5 to 10 business days',
      'Fitting': 'Included in Bonapriso salon or virtual measurement guide'
    },
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: true,
    viewsCount: 1680,
    whatsappClicks: 148,
    callClicks: 26,
    createdAt: '2026-03-20T14:00:00Z',
    updatedAt: '2026-11-04T12:00:00Z'
  },
  {
    id: 'prod_wax_executive',
    businessId: 'biz_eclat_couture',
    branchId: 'branch_eclat_bonapriso',
    title: 'Modern Wax-Print Executive Blazer & Trousers Set',
    slug: 'modern-wax-print-executive-blazer-trousers',
    description: 'Slim-fit corporate blazer with subtle African print accents on lapels and pocket squares. Crafted with breathable tropical Italian wool blend suited for the Douala climate.',
    mainImage: '/src/assets/images/featured_fashion_boutique_1793883027238.jpg',
    additionalImages: [],
    category: 'Fashion & Luxury Apparel',
    subcategory: 'Suits & Outerwear',
    brand: 'Éclat Urban',
    priceType: 'exact',
    priceXAF: 95000,
    condition: 'new',
    availability: 'available',
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'city',
      coverageDetails: 'Same day courier across Douala.',
      deliveryFeeXAF: 2000,
      instructions: 'Exchange allowed within 48h if sizing adjustment is needed.'
    },
    specifications: {
      'Material': 'Tropical Wool 70% / Cotton Wax 30%',
      'Lining': 'Silk Jacquard breathable lining',
      'Sizes Available': '46, 48, 50, 52, 54, 56'
    },
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: false,
    viewsCount: 740,
    whatsappClicks: 49,
    callClicks: 12,
    createdAt: '2026-04-05T09:00:00Z',
    updatedAt: '2026-10-29T10:00:00Z'
  },
  {
    id: 'prod_penja_white',
    businessId: 'biz_penja_organic',
    branchId: 'branch_penja_deido',
    title: 'Certified Protected Origin Penja White Pepper - Gourmet 1kg Vacuum Pack',
    slug: 'certified-penja-white-pepper-1kg-vacuum',
    description: 'Cameroon’s world-renowned volcanic soil pepper, officially recognized with African Protected Geographical Indication (PGI). Animalic, menthol, and floral notes prized by Michelin-star chefs globally.',
    mainImage: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg',
    additionalImages: [],
    category: 'Agro-Food & Natural Produce',
    subcategory: 'Gourmet Spices',
    brand: 'Sawa Penja Gold',
    priceType: 'exact',
    priceXAF: 22000,
    condition: 'new',
    availability: 'available',
    delivery: {
      available: true,
      pickupOnly: false,
      coverage: 'nationwide',
      coverageDetails: 'Delivery across Cameroon. Wholesalers export certificates available.',
      deliveryFeeXAF: 1500,
      instructions: 'Available in 250g, 500g, 1kg, and 25kg bulk bags for hotels and exporters.'
    },
    specifications: {
      'Certification': 'OAPI Indication Géographique Protégée (IGP)',
      'Origin': 'Moungo Department, Littoral Region',
      'Packaging': 'Food-grade moisture-barrier vacuum seal'
    },
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: false,
    viewsCount: 520,
    whatsappClicks: 34,
    callClicks: 15,
    createdAt: '2026-05-18T08:00:00Z',
    updatedAt: '2026-10-15T09:00:00Z'
  }
];

export const INITIAL_SERVICES: ServiceListing[] = [
  {
    id: 'serv_customs_freight',
    businessId: 'biz_wouri_logistics',
    title: 'Douala Autonomous Port (PAD) Customs Clearance & 20ft/40ft Container Transit',
    slug: 'douala-port-customs-clearance-container-transit',
    description: 'Comprehensive import/export transit operations at Douala Port. Fast single-window guichet unique (GUCE) declaration, vessel manifest clearance, phytosanitary certificates, and bonded transport to warehouses.',
    mainImage: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg',
    category: 'Logistics, Customs & Freight',
    priceType: 'starting_at',
    startingPriceXAF: 250000,
    coverageAreas: ['Douala Autonomous Port', 'Kribi Deep Seaport', 'Yaoundé Dry Port', 'CEMAC Transit Corridor'],
    availability: 'available',
    contactInstructions: 'Forward bill of lading (B/L) and commercial invoice on WhatsApp for immediate tax estimation.',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: true,
    viewsCount: 1120,
    whatsappClicks: 88,
    callClicks: 42,
    createdAt: '2026-02-15T11:00:00Z',
    updatedAt: '2026-11-04T10:00:00Z'
  },
  {
    id: 'serv_commercial_arch',
    businessId: 'biz_bastos_arch',
    title: 'Architectural Blueprinting, 3D BIM Modeling & Cameroon Building Permit Filing',
    slug: 'architectural-blueprinting-3d-bim-modeling-permit-filing',
    description: 'Full architectural study from conceptual sketches to structural civil engineering calculations, MEP mechanical/electrical design, and administrative dossier assembly for Urban Community (CUD/CUY) permits.',
    mainImage: '/src/assets/images/featured_service_consulting_1793883026134.jpg',
    category: 'Architecture & Engineering',
    priceType: 'starting_at',
    startingPriceXAF: 500000,
    coverageAreas: ['Douala (Littoral)', 'Yaoundé (Centre)', 'Kribi (South)', 'Bafoussam (West)'],
    availability: 'available',
    contactInstructions: 'Contact our lead architect directly on WhatsApp with land title and cadastre site plans.',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: false,
    viewsCount: 960,
    whatsappClicks: 52,
    callClicks: 21,
    createdAt: '2026-04-12T13:00:00Z',
    updatedAt: '2026-10-30T16:00:00Z'
  },
  {
    id: 'serv_bespoke_wedding_styling',
    businessId: 'biz_eclat_couture',
    title: 'VIP Bridal & Traditional Wedding Wardrobe Styling Consultation',
    slug: 'vip-bridal-traditional-wedding-wardrobe-styling',
    description: 'Personalized couture concierge service for couples and bridal parties. Color curation matching authentic regional heritage (Sawa, Grassfields, Beti, Grand-Nord) with modern high-fashion aesthetics.',
    mainImage: '/src/assets/images/featured_fashion_boutique_1793883027238.jpg',
    category: 'Events, Catering & Decor',
    priceType: 'request',
    coverageAreas: ['Douala Showroom', 'Yaoundé Private Suite', 'Virtual Consultations'],
    availability: 'available',
    contactInstructions: 'Send event dates and party size via WhatsApp to reserve consultation slot.',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isSponsored: false,
    viewsCount: 630,
    whatsappClicks: 47,
    callClicks: 14,
    createdAt: '2026-05-01T15:00:00Z',
    updatedAt: '2026-10-25T11:00:00Z'
  }
];

export const INITIAL_AD_PACKAGES: AdvertisingPackage[] = [
  {
    id: 'pkg_top_search',
    name: 'Top Search Placement',
    description: 'Pin your product or service listing to the top of relevant search results with a verified Sponsored tag.',
    placement: 'top_search',
    priceXAF: 25000,
    durationDays: 14,
    impressionLimit: 25000,
    badgeLabel: 'Sponsored Result',
    active: true
  },
  {
    id: 'pkg_hero_banner',
    name: 'Homepage Hero Spotlight',
    description: 'Marquee placement across ERNEXIA desktop and mobile homepages viewed by over 50,000 visitors monthly.',
    placement: 'hero_banner',
    priceXAF: 60000,
    durationDays: 30,
    badgeLabel: 'Featured Partner',
    active: true
  },
  {
    id: 'pkg_featured_biz',
    name: 'Verified Business Spotlight',
    description: 'Highlight your business profile in the Featured Businesses carousel with direct WhatsApp contact.',
    placement: 'featured_business',
    priceXAF: 15000,
    durationDays: 7,
    badgeLabel: 'Verified Spotlight',
    active: true
  },
  {
    id: 'pkg_category_spotlight',
    name: 'Category Header Banner',
    description: 'Prominent pinned banner on specific category browsing pages (e.g. Electronics, Fashion, Logistics).',
    placement: 'category_spotlight',
    priceXAF: 20000,
    durationDays: 14,
    badgeLabel: 'Category Leader',
    active: true
  }
];

export const INITIAL_CAMPAIGNS: AdvertisingCampaign[] = [
  {
    id: 'camp_101',
    sellerId: 'seller_emmanuel',
    businessId: 'biz_ktech',
    listingId: 'prod_macbook_m3',
    packageId: 'pkg_top_search',
    packageName: 'Top Search Placement',
    packagePriceXAF: 25000,
    durationDays: 14,
    status: 'active',
    paymentMethod: 'mtn_momo',
    paymentReference: 'MOMO-CMR-981245001-XAF',
    paymentSubmittedAt: '2026-11-01T08:30:00Z',
    paymentVerifiedBy: 'finance_manager@ernexia.cm',
    paymentVerifiedAt: '2026-11-01T09:15:00Z',
    approvedBy: 'ad_manager@ernexia.cm',
    approvedAt: '2026-11-01T10:00:00Z',
    startDate: '2026-11-01T10:00:00Z',
    endDate: '2026-11-15T10:00:00Z',
    impressions: 14200,
    clicks: 480,
    whatsappClicks: 114,
    callClicks: 38,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'camp_102',
    sellerId: 'seller_emmanuel',
    businessId: 'biz_wouri_logistics',
    listingId: 'serv_customs_freight',
    packageId: 'pkg_hero_banner',
    packageName: 'Homepage Hero Spotlight',
    packagePriceXAF: 60000,
    durationDays: 30,
    status: 'pending_payment_verification', // For testing Finance Manager approval workflow!
    paymentMethod: 'orange_money',
    paymentReference: 'OM-CI-4882199-DLA',
    paymentSubmittedAt: '2026-11-04T16:20:00Z',
    impressions: 0,
    clicks: 0,
    whatsappClicks: 0,
    callClicks: 0,
    createdAt: '2026-11-04T16:00:00Z'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    businessId: 'biz_ktech',
    listingId: 'prod_macbook_m3',
    customerId: 'cust_marie',
    customerName: 'Marie-Claire Ngo',
    rating: 5,
    comment: 'Authentic brand new MacBook delivered directly to my office in Bonanjo in 90 minutes. Serial number verified on Apple coverage portal. Top professionalism!',
    moderationStatus: 'approved',
    sellerResponse: {
      comment: 'Thank you Marie-Claire! We take pride in delivering genuine gear with direct after-sales assistance.',
      respondedAt: '2026-10-15T14:00:00Z'
    },
    createdAt: '2026-10-14T11:20:00Z'
  },
  {
    id: 'rev_2',
    businessId: 'biz_eclat_couture',
    listingId: 'prod_toghu_royal',
    customerId: 'cust_jean',
    customerName: 'Jean-Paul Fon',
    rating: 5,
    comment: 'The Toghu blazer was the centerpiece of my gala evening in Yaoundé. Masterful embroidery and precise measurement fitting.',
    moderationStatus: 'approved',
    sellerResponse: {
      comment: 'It was our honor to dress you Jean-Paul. Long live Cameroonian craftsmanship!',
      respondedAt: '2026-10-22T09:00:00Z'
    },
    createdAt: '2026-10-21T18:00:00Z'
  }
];
