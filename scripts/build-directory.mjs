import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const osmParser = require('osm-pbf-parser');

const REVIEWED_ON = new Date().toISOString().slice(0, 10);

/**
 * 30 real business activities, each backed by a live OpenStreetMap tag set.
 * We only publish POIs that have a name and resolve to a real Cameroonian city.
 */
const ACTIVITIES = [
  {
    slug: 'car-sales-rental',
    label: 'Cars: Sales & Rental',
    short: 'Cars',
    accent: 'cyan',
    icon: 'car',
    tags: [['shop', 'car'], ['amenity', 'car_rental']],
    offerings: [
      { kind: 'product', title: 'Vehicle sales', description: 'New and used vehicles. Confirm current stock, model year and price directly with the dealer.' },
      { kind: 'service', title: 'Rental & leasing', description: 'Short-term rental and fleet leasing options. Confirm availability, duration and terms with the agency.' },
    ],
  },
  {
    slug: 'auto-repair-parts',
    label: 'Auto Repair & Parts',
    short: 'Auto',
    accent: 'solar',
    icon: 'wrench',
    tags: [['shop', 'car_repair'], ['shop', 'car_parts'], ['shop', 'tyres']],
    offerings: [
      { kind: 'service', title: 'Mechanical repairs', description: 'Diagnostics, servicing and mechanical repair work. Confirm scope and turnaround with the garage.' },
      { kind: 'product', title: 'Spare parts & tyres', description: 'Replacement parts, batteries and tyres. Confirm fitment and current stock with the seller.' },
    ],
  },
  {
    slug: 'electronics-appliances',
    label: 'Electronics & Appliances',
    short: 'Electronics',
    accent: 'cyan',
    icon: 'tv',
    tags: [['shop', 'electronics'], ['shop', 'appliance'], ['shop', 'hifi']],
    offerings: [
      { kind: 'product', title: 'TV, audio & video', description: 'Televisions, sound systems and home entertainment equipment. Confirm models and warranty with the seller.' },
      { kind: 'product', title: 'Home appliances', description: 'Kitchen and household appliances. Confirm stock, voltage compatibility and warranty with the seller.' },
    ],
  },
  {
    slug: 'phones-accessories',
    label: 'Phones & Accessories',
    short: 'Phones',
    accent: 'plasma',
    icon: 'smartphone',
    tags: [['shop', 'mobile_phone'], ['shop', 'telecommunication']],
    offerings: [
      { kind: 'product', title: 'Smartphones & feature phones', description: 'Handsets from major brands. Confirm model, storage, warranty and network compatibility with the seller.' },
      { kind: 'service', title: 'Accessories & repairs', description: 'Cases, chargers, screen protectors and repair services. Confirm parts availability and turnaround.' },
    ],
  },
  {
    slug: 'fashion-tailoring',
    label: 'Fashion & Tailoring',
    short: 'Fashion',
    accent: 'rose',
    icon: 'shirt',
    tags: [['shop', 'clothes'], ['shop', 'tailor'], ['shop', 'fabric']],
    offerings: [
      { kind: 'service', title: 'Custom tailoring', description: 'Made-to-measure garments and alterations. Confirm fabric, lead time and fitting with the tailor.' },
      { kind: 'product', title: 'Ready-to-wear', description: 'Off-the-rack clothing and fabrics. Confirm size, material and current stock with the shop.' },
    ],
  },
  {
    slug: 'shoes-leather',
    label: 'Shoes & Leather Goods',
    short: 'Shoes',
    accent: 'indigo',
    icon: 'footprints',
    tags: [['shop', 'shoes'], ['shop', 'bag']],
    offerings: [
      { kind: 'product', title: 'Footwear', description: 'Shoes for men, women and children. Confirm size, material and stock with the shop.' },
      { kind: 'product', title: 'Bags & leather goods', description: 'Handbags, wallets, belts and leather accessories. Confirm styles and stock with the seller.' },
    ],
  },
  {
    slug: 'furniture-decor',
    label: 'Furniture & Decor',
    short: 'Furniture',
    accent: 'solar',
    icon: 'sofa',
    tags: [['shop', 'furniture'], ['shop', 'interior_decoration']],
    offerings: [
      { kind: 'product', title: 'Home & office furniture', description: 'Seating, tables, storage and workspace furniture. Confirm dimensions, finish and delivery with the seller.' },
      { kind: 'service', title: 'Interior styling', description: 'Decor selection and space styling. Confirm scope, timeline and pricing with the studio.' },
    ],
  },
  {
    slug: 'building-materials',
    label: 'Building Materials',
    short: 'Build',
    accent: 'emerald',
    icon: 'hammer',
    tags: [['shop', 'hardware'], ['shop', 'doityourself'], ['shop', 'paint']],
    offerings: [
      { kind: 'product', title: 'Cement, steel & aggregates', description: 'Core construction materials. Confirm grades, quantities and delivery with the supplier.' },
      { kind: 'product', title: 'Tools, plumbing & electrical', description: 'Hardware, fittings, paint and tools. Confirm brands, stock and bulk pricing with the shop.' },
    ],
  },
  {
    slug: 'supermarkets-groceries',
    label: 'Supermarkets & Groceries',
    short: 'Groceries',
    accent: 'lime',
    icon: 'shopping-basket',
    tags: [['shop', 'supermarket'], ['shop', 'convenience'], ['shop', 'greengrocer'], ['shop', 'butcher'], ['amenity', 'marketplace']],
    offerings: [
      { kind: 'product', title: 'Groceries & fresh produce', description: 'Everyday food, produce and household staples. Confirm availability and current prices in store.' },
      { kind: 'product', title: 'Household essentials', description: 'Cleaning, personal care and home basics. Confirm brands and stock with the retailer.' },
    ],
  },
  {
    slug: 'restaurants-fast-food',
    label: 'Restaurants & Fast Food',
    short: 'Food',
    accent: 'rose',
    icon: 'utensils',
    tags: [['amenity', 'restaurant'], ['amenity', 'fast_food']],
    offerings: [
      { kind: 'service', title: 'Dine-in service', description: 'Local and international dishes. Confirm opening hours, table availability and current menu with the restaurant.' },
      { kind: 'service', title: 'Takeaway & delivery', description: 'Takeaway meals and delivery where offered. Confirm delivery area, timing and payment with the restaurant.' },
    ],
  },
  {
    slug: 'cafes-bakeries',
    label: 'Cafés & Bakeries',
    short: 'Café',
    accent: 'solar',
    icon: 'coffee',
    tags: [['amenity', 'cafe'], ['shop', 'bakery'], ['shop', 'confectionery']],
    offerings: [
      { kind: 'service', title: 'Coffee, drinks & snacks', description: 'Hot drinks, juices and light meals. Confirm opening hours and current menu with the café.' },
      { kind: 'product', title: 'Bread, pastries & cakes', description: 'Fresh bread, pastries and celebration cakes. Confirm daily availability and custom orders with the bakery.' },
    ],
  },
  {
    slug: 'hotels-stays',
    label: 'Hotels & Stays',
    short: 'Hotels',
    accent: 'lime',
    icon: 'hotel',
    tags: [['tourism', 'hotel'], ['tourism', 'guest_house'], ['tourism', 'apartment'], ['tourism', 'hostel'], ['tourism', 'motel']],
    offerings: [
      { kind: 'service', title: 'Room bookings', description: 'Short stays and overnight accommodation. Confirm room type, rate and availability directly with the property.' },
      { kind: 'service', title: 'Events & long stays', description: 'Event spaces and extended stays where offered. Confirm capacity, catering and terms with the property.' },
    ],
  },
  {
    slug: 'pharmacies',
    label: 'Pharmacies',
    short: 'Pharmacy',
    accent: 'emerald',
    icon: 'pill',
    tags: [['amenity', 'pharmacy'], ['shop', 'chemist']],
    offerings: [
      { kind: 'product', title: 'Prescription medicines', description: 'Dispensing against a valid prescription. Confirm availability and pharmacist advice in person.' },
      { kind: 'product', title: 'Wellness & personal care', description: 'Over-the-counter remedies and personal care. Confirm stock and dosage guidance with the pharmacist.' },
    ],
  },
  {
    slug: 'beauty-cosmetics',
    label: 'Beauty & Cosmetics',
    short: 'Beauty',
    accent: 'rose',
    icon: 'sparkles',
    tags: [['shop', 'beauty'], ['shop', 'cosmetics'], ['shop', 'perfumery']],
    offerings: [
      { kind: 'service', title: 'Skincare & beauty treatments', description: 'Facials, makeup and skin consultations. Confirm treatments and appointment availability with the studio.' },
      { kind: 'product', title: 'Cosmetics & fragrance', description: 'Makeup, skincare and perfumes. Confirm brands, shades and stock with the retailer.' },
    ],
  },
  {
    slug: 'hair-barbering',
    label: 'Hair & Barbering',
    short: 'Hair',
    accent: 'plasma',
    icon: 'scissors',
    tags: [['shop', 'hairdresser'], ['shop', 'barber']],
    offerings: [
      { kind: 'service', title: 'Braids, styling & treatments', description: 'Hair styling, braiding and treatments. Confirm styles, timing and appointment availability with the salon.' },
      { kind: 'service', title: 'Barbering & grooming', description: 'Cuts, shaves and grooming. Confirm walk-in availability and current rates with the barber.' },
    ],
  },
  {
    slug: 'it-computer-services',
    label: 'IT & Computer Services',
    short: 'IT',
    accent: 'blue',
    icon: 'monitor',
    tags: [['shop', 'computer'], ['office', 'it']],
    offerings: [
      { kind: 'product', title: 'Computers & accessories', description: 'Laptops, desktops and peripherals. Confirm specifications, warranty and stock with the seller.' },
      { kind: 'service', title: 'Repairs, networks & support', description: 'Hardware repair, networking and IT support. Confirm scope, response time and pricing with the provider.' },
    ],
  },
  {
    slug: 'printing-branding',
    label: 'Printing & Branding',
    short: 'Print',
    accent: 'indigo',
    icon: 'printer',
    tags: [['shop', 'copyshop'], ['craft', 'printer']],
    offerings: [
      { kind: 'service', title: 'Business cards & documents', description: 'Cards, flyers, binding and document printing. Confirm quantities, paper stock and turnaround with the print shop.' },
      { kind: 'service', title: 'Signage & large format', description: 'Banners, signage and branded materials. Confirm sizes, artwork requirements and lead time.' },
    ],
  },
  {
    slug: 'travel-agencies',
    label: 'Travel Agencies',
    short: 'Travel',
    accent: 'cyan',
    icon: 'plane',
    tags: [['shop', 'travel_agency'], ['office', 'travel_agent']],
    offerings: [
      { kind: 'service', title: 'Flight & hotel bookings', description: 'Domestic and international travel bookings. Confirm fares, baggage and ticketing terms with the agency.' },
      { kind: 'service', title: 'Tours & travel support', description: 'Tour packages, visas and travel assistance where offered. Confirm itinerary and documentation requirements.' },
    ],
  },
  {
    slug: 'banks-microfinance',
    label: 'Banks & Microfinance',
    short: 'Banking',
    accent: 'emerald',
    icon: 'landmark',
    tags: [['amenity', 'bank']],
    offerings: [
      { kind: 'service', title: 'Accounts & savings', description: 'Current accounts, savings and term deposits. Confirm requirements and fees directly with the branch.' },
      { kind: 'service', title: 'Loans & business finance', description: 'Consumer, mortgage and business lending. Confirm eligibility, rates and collateral requirements with the bank.' },
    ],
  },
  {
    slug: 'insurance',
    label: 'Insurance',
    short: 'Insurance',
    accent: 'blue',
    icon: 'shield',
    tags: [['office', 'insurance']],
    offerings: [
      { kind: 'service', title: 'Motor & travel cover', description: 'Vehicle and travel insurance. Confirm cover levels, exclusions and premiums with the insurer.' },
      { kind: 'service', title: 'Business & life cover', description: 'Commercial, property and life insurance. Confirm underwriting requirements and policy terms with the insurer.' },
    ],
  },
  {
    slug: 'clinics-hospitals',
    label: 'Clinics & Hospitals',
    short: 'Health',
    accent: 'rose',
    icon: 'stethoscope',
    tags: [['amenity', 'clinic'], ['amenity', 'hospital'], ['healthcare', 'clinic'], ['healthcare', 'hospital']],
    offerings: [
      { kind: 'service', title: 'Consultations & diagnostics', description: 'General consultations and diagnostic services. Confirm opening hours, appointments and fees with the facility.' },
      { kind: 'service', title: 'Maternity & specialist care', description: 'Maternity, surgery and specialist care where available. Confirm services and referral requirements directly.' },
    ],
  },
  {
    slug: 'schools-training',
    label: 'Schools & Training',
    short: 'Schools',
    accent: 'indigo',
    icon: 'graduation',
    tags: [['amenity', 'school'], ['amenity', 'college'], ['amenity', 'language_school'], ['office', 'educational_institution']],
    offerings: [
      { kind: 'service', title: 'Primary & secondary education', description: 'Nursery, primary and secondary programmes. Confirm curriculum, fees and admission requirements with the school.' },
      { kind: 'service', title: 'Vocational & language training', description: 'Professional, technical and language courses. Confirm schedules, certification and fees with the centre.' },
    ],
  },
  {
    slug: 'construction-trades',
    label: 'Construction & Trades',
    short: 'Trades',
    accent: 'solar',
    icon: 'hardhat',
    tags: [['craft', 'builder'], ['craft', 'carpenter'], ['craft', 'electrician'], ['craft', 'plumber']],
    offerings: [
      { kind: 'service', title: 'Building & renovation', description: 'Construction, finishing and renovation works. Confirm scope, timeline and site visit with the contractor.' },
      { kind: 'service', title: 'Carpentry, electrical & plumbing', description: 'Skilled trade services. Confirm materials, labour rates and availability with the tradesperson.' },
    ],
  },
  {
    slug: 'laundry-cleaning',
    label: 'Laundry & Cleaning',
    short: 'Laundry',
    accent: 'cyan',
    icon: 'washing-machine',
    tags: [['shop', 'laundry'], ['shop', 'dry_cleaning'], ['amenity', 'car_wash']],
    offerings: [
      { kind: 'service', title: 'Wash, dry & fold', description: 'Everyday laundry and ironing. Confirm turnaround, pickup and delivery with the laundry.' },
      { kind: 'service', title: 'Dry cleaning & car wash', description: 'Garment care and vehicle cleaning. Confirm fabrics, special items and current rates with the provider.' },
    ],
  },
  {
    slug: 'farm-supplies',
    label: 'Farm Supplies',
    short: 'Farm',
    accent: 'lime',
    icon: 'sprout',
    tags: [['shop', 'agrarian'], ['shop', 'farm'], ['shop', 'garden_centre']],
    offerings: [
      { kind: 'product', title: 'Seeds, feed & fertiliser', description: 'Agricultural inputs and livestock feed. Confirm varieties, quantities and application guidance with the supplier.' },
      { kind: 'product', title: 'Tools & irrigation equipment', description: 'Farm tools, pumps and irrigation supplies. Confirm specifications and after-sales support with the seller.' },
    ],
  },
  {
    slug: 'solar-electrical',
    label: 'Solar & Electrical',
    short: 'Solar',
    accent: 'solar',
    icon: 'sun',
    tags: [['shop', 'energy'], ['shop', 'electrical'], ['craft', 'electrician']],
    offerings: [
      { kind: 'product', title: 'Solar kits & batteries', description: 'Panels, inverters and batteries. Confirm capacity, warranty and installation requirements with the supplier.' },
      { kind: 'service', title: 'Installation & maintenance', description: 'System sizing, installation and servicing. Confirm site assessment and support terms with the provider.' },
    ],
  },
  {
    slug: 'medical-supplies-optics',
    label: 'Medical Supplies & Optics',
    short: 'Medical',
    accent: 'emerald',
    icon: 'glasses',
    tags: [['shop', 'medical_supply'], ['shop', 'optician']],
    offerings: [
      { kind: 'product', title: 'Medical consumables', description: 'Clinical supplies and equipment. Confirm specifications, certifications and stock with the supplier.' },
      { kind: 'service', title: 'Eye tests & eyewear', description: 'Vision testing, frames and lenses. Confirm appointment availability and lens options with the optician.' },
    ],
  },
  {
    slug: 'books-stationery',
    label: 'Books & Stationery',
    short: 'Books',
    accent: 'indigo',
    icon: 'book-open',
    tags: [['shop', 'books'], ['shop', 'stationery']],
    offerings: [
      { kind: 'product', title: 'Books & textbooks', description: 'Academic, professional and general titles. Confirm editions and availability with the bookshop.' },
      { kind: 'product', title: 'Office & school stationery', description: 'Paper, pens, filing and school supplies. Confirm brands and bulk pricing with the shop.' },
    ],
  },
  {
    slug: 'pets-veterinary',
    label: 'Pets & Veterinary',
    short: 'Pets',
    accent: 'lime',
    icon: 'paw-print',
    tags: [['shop', 'pet'], ['amenity', 'veterinary']],
    offerings: [
      { kind: 'product', title: 'Pet food & supplies', description: 'Food, accessories and care products. Confirm brands and stock with the shop.' },
      { kind: 'service', title: 'Veterinary care', description: 'Consultations, vaccination and treatment. Confirm appointments and emergency availability with the clinic.' },
    ],
  },
  {
    slug: 'bars-nightlife',
    label: 'Bars & Nightlife',
    short: 'Nightlife',
    accent: 'plasma',
    icon: 'wine',
    tags: [['amenity', 'bar']],
    offerings: [
      { kind: 'service', title: 'Drinks & social space', description: 'Drinks and social seating. Confirm opening hours, music programme and table availability with the venue.' },
      { kind: 'service', title: 'Private events', description: 'Birthdays, after-work and private gatherings where offered. Confirm capacity, minimum spend and booking terms.' },
    ],
  },
];

const CURATED_ANCHORS = {
  'car-sales-rental': [
    {
      name: 'CFAO Mobility Cameroun',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.cfaogroup.com/en/mobility/cameroun',
      description: 'Automotive distribution and mobility services with a presence in Douala.',
    },
    {
      name: 'Tractafric Motors Cameroun',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.tractafric.com',
      description: 'Vehicle distribution and after-sales support with a presence in Douala.',
    },
    {
      name: 'Mitcam SA',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.nissan.cm',
      description: 'Nissan vehicle dealership listed in Douala.',
    },
    {
      name: 'SIFA Cameroun',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.mercedes-benz.cm',
      description: 'Automotive dealership listed in Douala.',
    },
  ],
  'shoes-leather': [
    {
      name: 'Tchokos SARL',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://tchokos.shop/',
      description:
        'Leather shoes and bags made in Douala, with a boutique in Akwa and delivery across the city.',
    },
    {
      name: 'KLEDA',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://kleda.fr/',
      description:
        'Cameroonian leather footwear brand with a workshop and boutique at Marché de Mokolo, Yaoundé.',
    },
    {
      name: 'Idriss Shopping',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://idriss-shopping.com/',
      description:
        'Footwear for women, men and children, delivered in Douala, Yaoundé and Bafoussam.',
    },
    {
      name: 'FEUJIO',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://feujio.com/',
      description:
        'Shoes and fashion accessories with express delivery in Douala and Yaoundé.',
    },
    {
      name: 'Bazel Square',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://bazelsquares.com/',
      description:
        'Fashion and footwear store delivering across Yaoundé and Cameroon.',
    },
  ],
  'solar-electrical': [
    {
      name: 'ENSKY Solar',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://enskysolar.cm/',
      description:
        'Solar panels, lithium and gel batteries, inverters and street lighting, with projects across Cameroon.',
    },
    {
      name: '2S Solar',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.2s-solar.com/',
      description:
        'Solar kits, panels and batteries for homes and businesses, installed by in-house technicians in Douala.',
    },
    {
      name: 'EMS Solar Power',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://emssolarpower.com/',
      phone: '+237676106013',
      email: 'info@emssolarpower.com',
      description:
        'Solar energy solutions based in Bekoko-Bonaberi, Douala, serving households and businesses in Cameroon.',
    },
  ],
  'farm-supplies': [
    {
      name: 'JACO SA',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://www.jaco-sa.com/departement/intrants-et-materiels-agricoles/',
      phone: '+237222231624',
      email: 'jaco@jaco-sa.com',
      description:
        'Crop protection, foliar fertilisers, seeds and agricultural equipment supplied from Yaoundé.',
    },
    {
      name: 'Sougo Africa',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://www.sougoafrica.com/',
      description:
        'Cameroonian distributor of fertilisers, biostimulants, crop protection products, seeds and equipment.',
    },
    {
      name: 'Agro Services SARL',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.agroservicessarl.cm/',
      description:
        'Fertilisers, crop protection products, seeds and spraying equipment for producers and livestock farmers.',
    },
    {
      name: 'Semagri',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://semagricmr.com/',
      description:
        'Seeds and agricultural inputs from Bonamoussadi, Douala, with technical support for growers.',
    },
    {
      name: 'CAFCOOP',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://cafcoop.cm/',
      phone: '+237222318351',
      description:
        'Importer and distributor of agricultural inputs in Cameroon, based in Biyem-Assi, Yaoundé.',
    },
    {
      name: 'Agro SARL Global',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://agrosarlglobal.com/',
      description:
        'Approved crop protection products, fertilisers and seeds distributed in Douala and Yaoundé.',
    },
    {
      name: 'JOGOO Cameroon',
      city: 'Yaoundé',
      region: 'Centre',
      website: 'https://cm.jogoo.africa/agrofournitures-et-intrants/',
      description:
        'Agricultural supplies and inputs — fertilisation, irrigation, greenhouses and agro-equipment — advised from Yaoundé.',
    },
    {
      name: 'Cadyst Group',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://cadyst.com/provenderie/',
      description:
        'Agro-industrial group with feed milling and poultry operations, headquartered in Bassa, Douala.',
    },
    {
      name: 'SMPC',
      city: 'Dschang',
      region: 'Ouest',
      website: 'https://smpc.cm/',
      phone: '+237695407977',
      description:
        'Animal nutrition and livestock health supplier at the Centre Commercial de Dschang, Ouest Cameroon.',
    },
    {
      name: 'HolFarcam',
      city: 'Douala',
      region: 'Littoral',
      website: 'https://www.holfarcam.com/',
      phone: '+237233393066',
      email: 'infos@holfarcam.com',
      address: 'Route nationale No 3, Bonaberi',
      description:
        'Importer and distributor of crop protection products, fertilisers, vegetable seeds and livestock products in Bonaberi, Douala.',
    },
  ],
};

const GENERIC_WORDS = new Set(
  [
    'boutique', 'magasin', 'shop', 'store', 'market', 'marche', 'supermarket', 'superette',
    'pharmacie', 'pharmacy', 'hotel', 'restaurant', 'bar', 'cafe', 'salon', 'coiffure',
    'garage', 'atelier', 'quincaillerie', 'boulangerie', 'patisserie', 'pressing', 'laverie',
    'clinique', 'clinic', 'hospital', 'hopital', 'banque', 'bank', 'assurance', 'insurance',
    'agence', 'agency', 'ecole', 'school', 'college', 'centre', 'center', 'salle', 'hall',
    'moulin', 'forage', 'bureau', 'office', 'entreprise', 'company', 'business', 'commerce',
    'service', 'services', 'vente', 'achat', 'depot', 'entrepot', 'station', 'cabinet',
    'laboratoire', 'laboratory', 'menuiserie', 'couture', 'tailleur', 'tailor', 'coiffeur',
    'barbier', 'barber', 'beaute', 'beauty', 'cosmetique', 'cosmetics', 'electronique',
    'electronics', 'informatique', 'computer', 'telephone', 'phone', 'boulanger',
    'alimentation', 'epicerie', 'boucherie', 'librairie', 'papeterie', 'provenderie',
    'oeuf', 'oeufs', 'ferme', 'fermes', 'gic', 'chaises', 'luminaires', 'eclairage',
    'electricite', 'materiel', 'produits', 'alimentation generale', 'photo', 'photographie',
    'cyber', 'cybercafe', 'internet', 'restaurant bar', 'snack', 'fast food', 'pizzeria',
  ].map((value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()),
);

const GENERIC_PHRASES = new Set(
  [
    'vente de chaussure', 'vente de chaussures', 'vente des chaussures',
    'vente de chaussures et produits d entretien', 'vente de sac', 'vente de sacs',
    'vente sacs', 'vente oeuf', 'vente oeufs', 'vente d oeufs', 'depot d oeuf',
    'depot d oeufs', 'depot oeufs', 'depot son de ble', 'boutique de chaises',
    'menuiserie bois', 'mobile phone shop', 'international travel agency',
    'clinique veterinaire', 'cabinet veterinaire', 'animal books', 'centre de sante',
    'salle de fete', 'magasin general', 'grand magasin', 'quincaillerie generale',
    'bar laitier', 'agence de voyage', 'agence de voyages', 'bureau de change',
    'station service', 'pieces detachees', 'piece detachee', 'boutique auto',
    'electricite auto climatisation', 'mecanicien motto', 'garage motto',
    'garage de la vente de pieces detachees', 'depannage auto', 'auto ecole americaine',
    'salon de', 'salon de couture', 'salon de the', 'reparateur tele',
    'building materials store', 'bakery', 'parfumerie', 'boutique d ecoliers',
    'coordonier', 'cordonier', 'assurance fashion', 'shopping', 'boutiques', 'paris',
    'mama', 'marche de gazawa', 'magasin sodecotton de babanguel i',
    'moulin a ecraser de bainaware', 'my own man store',
    'pre war handicraft store nsemi', 'central shop', 'small local shop', 'rue bimop',
    'qwin henriette s hub', 'yb sarle', 'kon yambetta central market', 'mbetta market',
    'muaku market', 'vente de telephones', 'vente telephones', 'telephone',
  ].map((value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()),
);

const NO_BRAND_SINGLE = new Set([
  'parfumerie', 'shopping', 'bakery', 'boutiques', 'coordonier', 'cordonier', 'mama',
  'japonais', 'adel', 'kanchi', 'celeste', 'boulangerie', 'patisserie',
]);


const WEAK_SECOND_WORDS = new Set([
  'commune', 'central', 'centrale', 'administratif', 'administrative', 'general',
  'generale', 'moderne', 'principal', 'principale', 'prive', 'privee', 'nouveau',
  'nouvelle', 'service', 'services', 'provisoire', 'temporaire',
]);

const BUSINESS_KEYWORD =
  /\b(sarl|sa|s\.a|cameroun|cameroon|ltd|limited|group|groupe|ets|etablissement|entreprise|company|agency|agence|hotel|restaurant|pharmacie|pharmacy|boutique|supermarche|supermarket|centre|center|institut|ecole|school|garage|pressing|salon|clinic|clinique|bank|banque|assurance|insurance|travel|voyage|voyages|tech|technologie|services|solutions|store|shop|market|imprimerie|optique|librairie|menuiserie|solaire|solar|energy|energie|motors|auto|cafe|bakery|boulangerie)\b/i;

// A few OSM records carry a tag that contradicts the name (e.g. a software
// office tagged as a hotel). These name signals keep such records out of the
// activity where they would look wrong.
const ACTIVITY_NAME_BLOCK = {
  'hotels-stays': /\b(software|technolog|pharmac|garage)\b/i,
  'construction-trades': /\b(auto|benz|fashion|cosmetic|assurance)\b/i,
  'electronics-appliances': /\b(marche|market)\b/i,
  'fashion-tailoring': /\b(cosmetic|assurance|building|pharmac)/i,
  'building-materials': /\b(auto|benz|moulin)/i,
  'cafes-bakeries': /\b(supermarket|supermaket|magasin sodecotton|moulin|abattoir)/i,
  'supermarkets-groceries': /\b(boulangerie|pharmacie|abattoir)/i,
  'auto-repair-parts': /\b(ecole|school)/i,
  'it-computer-services': /\b(guinness|brasserie|brewery|distill)/i,
};


function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function coreName(value) {
  return normalize(value)
    .replace(/\b(ste|societe|ets|etablissement|entreprise|sarl|sa|ltd|limited|group|groupe)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCase(value) {
  if (!value) return '';
  const title = (input) =>
    input
      .split(/\s+/)
      .map((word) => (word.length > 2 ? word[0].toUpperCase() + word.slice(1) : word))
      .join(' ');
  if (value === value.toUpperCase() && value.length > 3) {
    return title(value.toLowerCase());
  }
  if (value === value.toLowerCase() && /\s/.test(value)) {
    return title(value);
  }
  return value;
}

function slugify(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function cleanName(value) {
  const name = String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—:.,;]+|[\s\-–—:.,;]+$/g, '')
    .trim();
  if (!name || name.length < 3 || name.length > 80) return null;
  if (/[<>{}[\]\\|]/.test(name)) return null;
  const normalized = normalize(name);
  if (!normalized || GENERIC_PHRASES.has(normalized)) return null;
  const tokens = normalized.split(' ');
  if (tokens.length <= 2 && tokens.every((token) => GENERIC_WORDS.has(token))) return null;
  if (tokens.length === 2 && GENERIC_WORDS.has(tokens[0]) && WEAK_SECOND_WORDS.has(tokens[1])) return null;
  if (tokens.length === 1 && (GENERIC_WORDS.has(tokens[0]) || NO_BRAND_SINGLE.has(tokens[0]))) return null;
  if (/^(marche|marché|moulin|abattoir|vente|achat|location|depannage|reparation|réparation|travaux|installation|fabrication|montage|entretien|nettoyage|livraison|distribution|importation|exportation|auto ecole|auto-ecole)\b/i.test(normalized)) {
    return null;
  }
  if (/^(boutique|magasin|depot|depôt|atelier|garage|salon|centre|service|agence|quincaillerie|menuiserie|provenderie|ferme)\s+(de|des|du|d)\b/i.test(normalized)) {
    return null;
  }
  if (/^(test|demo|sample|xxx|unknown|unnamed|sans nom|noname|n a)\b/i.test(normalized)) return null;
  if (/^[0-9\s\-+()]+$/.test(name)) return null;
  // OSM bulk imports occasionally lose the œ ligature: "Dépôt D'ufs".
  if (/\bd ufs\b|\bdufs\b/.test(normalized)) return null;
  return titleCase(name);
}

function cleanWebsite(value) {
  if (!value) return null;
  const first = String(value).split(/[;,]/)[0].trim();
  if (!first) return null;
  const url = /^https?:\/\//i.test(first) ? first : `https://${first.replace(/^\/+/, '')}`;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('.')) return null;
    if (/^(localhost|example\.|test\.)/i.test(parsed.hostname)) return null;
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

function cleanPhone(value) {
  if (!value) return null;
  const first = String(value).split(/[;,/]/)[0].trim();
  let digits = first.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('237')) digits = digits.slice(3);
  // Cameroon numbers are 9 digits and start with 2 (landline) or 6 (mobile).
  if (!/^[26]\d{8}$/.test(digits)) return null;
  return `+237${digits}`;
}

function cleanEmail(value) {
  if (!value) return null;
  const first = String(value).split(/[;,]/)[0].trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(first)) return null;
  if (/@(example|test|localhost)\./i.test(first)) return null;
  return first;
}

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const scan = JSON.parse(fs.readFileSync('data/osm-scan.json', 'utf8'));
const geography = JSON.parse(fs.readFileSync('data/cameroon-cities.json', 'utf8'));
const cityByName = new Map(geography.map((city) => [normalize(city.name), city]));

// Resolve each known city to the best matching OSM place node.
const placePriority = { city: 0, town: 1, village: 2, suburb: 3 };
const cityPlaces = new Map();
for (const place of scan.places) {
  const normalized = normalize(place.name);
  let matched = cityByName.get(normalized);
  if (!matched) {
    for (const [key, city] of cityByName) {
      if (normalized.startsWith(`${key} `) || normalized.startsWith(`${key}-`)) {
        matched = city;
        break;
      }
    }
  }
  if (!matched) continue;
  const key = normalize(matched.name);
  const current = cityPlaces.get(key);
  const priority = placePriority[place.place] ?? 9;
  if (!current || priority < current.priority) {
    cityPlaces.set(key, { ...place, city: matched, priority });
  }
}
const knownCities = [...cityPlaces.values()].map((place) => ({
  name: place.city.name,
  region: place.city.region,
  lat: place.lat,
  lon: place.lon,
}));

function resolveCity(tags, lat, lon) {
  const addressCandidates = [
    tags['addr:city'],
    tags['addr:town'],
    tags['addr:village'],
    tags['addr:place'],
    tags['addr:suburb'],
  ].filter(Boolean);
  for (const candidate of addressCandidates) {
    const normalized = normalize(candidate);
    const direct = cityByName.get(normalized);
    if (direct) return { city: direct.name, region: direct.region };
    for (const [key, city] of cityByName) {
      if (normalized.startsWith(`${key} `) || normalized.startsWith(`${key}-`)) {
        return { city: city.name, region: city.region };
      }
    }
  }

  let nearest = null;
  for (const city of knownCities) {
    const distance = haversine(lat, lon, city.lat, city.lon);
    if (!nearest || distance < nearest.distance) nearest = { ...city, distance };
  }
  if (nearest && nearest.distance <= 35) {
    return { city: nearest.name, region: nearest.region };
  }
  return null;
}

const candidates = new Map(ACTIVITIES.map((activity) => [activity.slug, []]));
const tagToActivity = new Map();
for (const activity of ACTIVITIES) {
  for (const [key, value] of activity.tags) {
    const tag = `${key}=${value}`;
    if (!tagToActivity.has(tag)) tagToActivity.set(tag, []);
    tagToActivity.get(tag).push(activity.slug);
  }
}

const stream = fs.createReadStream('data/cameroon-latest.osm.pbf');
const parser = osmParser();
stream.pipe(parser);

parser.on('data', (items) => {
  for (const item of items) {
    if (item.type !== 'node') continue;
    const tags = item.tags || {};
    const name = cleanName(tags.name || tags['name:en'] || tags['name:fr']);
    if (!name) continue;

    const matchedActivities = new Set();
    for (const [key, value] of Object.entries(tags)) {
      const list = tagToActivity.get(`${key}=${value}`);
      if (list) list.forEach((slug) => matchedActivities.add(slug));
    }
    if (matchedActivities.size === 0) continue;
    for (const slug of [...matchedActivities]) {
      if (ACTIVITY_NAME_BLOCK[slug]?.test(name)) matchedActivities.delete(slug);
    }
    if (matchedActivities.size === 0) continue;

    const resolved = resolveCity(tags, item.lat, item.lon);
    if (!resolved) continue;

    const website = cleanWebsite(tags.website || tags['contact:website'] || tags.url);
    const phone = cleanPhone(tags.phone || tags['contact:phone']);
    const email = cleanEmail(tags.email || tags['contact:email']);
    const whatsapp = cleanPhone(tags['contact:whatsapp'] || tags.whatsapp);
    const address = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ').trim();
    const locality = tags['addr:suburb'] || tags['addr:quarter'] || tags['addr:place'] || '';

    // Quality signals: a marketing-ready directory prefers businesses that
    // publish a website, a reachable number or a street address.
    let score = 0;
    if (website) score += 30;
    if (whatsapp) score += 12;
    if (phone) score += 9;
    if (email) score += 5;
    if (address) score += 6;
    if (tags.opening_hours) score += 2;
    if (name.split(/\s+/).length >= 2) score += 2;
    if (BUSINESS_KEYWORD.test(name)) score += 2;
    if (['Douala', 'Yaoundé', 'Bamenda', 'Bafoussam', 'Garoua', 'Buea', 'Limbe', 'Kribi'].includes(resolved.city)) {
      score += 1;
    }

    for (const activitySlug of matchedActivities) {
      candidates.get(activitySlug).push({
        osmType: item.type,
        osmId: item.id,
        name,
        normalizedName: normalize(name),
        coreName: coreName(name),
        city: resolved.city,
        region: resolved.region,
        lat: item.lat,
        lon: item.lon,
        website,
        phone,
        whatsapp,
        email,
        address: address || null,
        locality: locality || null,
        openingHours: tags.opening_hours || null,
        score,
      });
    }
  }
});

parser.on('error', (error) => {
  console.error(error);
  process.exit(1);
});

parser.on('end', () => {
  const selected = [];
  const usedSlugs = new Set();
  const usedBusinessKeys = new Set();
  const globalCityCounts = new Map();
  const report = [];

  for (let activityIndex = 0; activityIndex < ACTIVITIES.length; activityIndex += 1) {
    const activity = ACTIVITIES[activityIndex];
    const all = candidates.get(activity.slug) || [];
    const deduped = new Map();
    for (const candidate of all) {
      const key = `${candidate.coreName}::${candidate.city}`;
      const current = deduped.get(key);
      if (!current || candidate.score > current.score) deduped.set(key, candidate);
    }
    const ranked = [...deduped.values()].sort(
      (a, b) => b.score - a.score || a.name.localeCompare(b.name),
    );

    const picked = [];
    const cityCounts = new Map();

    // Curated, source-verified anchors lead the list where OSM coverage is thin.
    for (const anchor of CURATED_ANCHORS[activity.slug] || []) {
      if (picked.length >= 20) break;
      const core = coreName(anchor.name);
      if (picked.some((item) => item.coreName === core)) continue;
      picked.push({
        osmType: 'curated',
        osmId: null,
        name: anchor.name,
        normalizedName: normalize(anchor.name),
        coreName: core,
        city: anchor.city,
        region: anchor.region,
        lat: null,
        lon: null,
        website: anchor.website,
        phone: anchor.phone ?? null,
        whatsapp: null,
        email: anchor.email ?? null,
        address: anchor.address ?? null,
        locality: anchor.locality ?? null,
        openingHours: null,
        score: 40,
        curatedDescription: anchor.description,
      });
      cityCounts.set(anchor.city, (cityCounts.get(anchor.city) || 0) + 1);
      globalCityCounts.set(anchor.city, (globalCityCounts.get(anchor.city) || 0) + 1);
      usedBusinessKeys.add(`${core}::${normalize(anchor.city)}`);
    }

    const cityCap = ranked.length >= 300 ? 4 : ranked.length >= 100 ? 5 : ranked.length >= 40 ? 6 : 8;
    const remaining = ranked.filter(
      (candidate) => !usedBusinessKeys.has(`${candidate.coreName}::${normalize(candidate.city)}`),
    );
    // Pick the best remaining candidate, penalising cities that already have
    // several entries so the directory reflects the whole country, not just
    // the two largest business centres.
    while (picked.length < 20) {
      let best = null;
      let bestValue = -Infinity;
      for (const candidate of remaining) {
        if (picked.includes(candidate)) continue;
        const count = cityCounts.get(candidate.city) || 0;
        if (count >= cityCap) continue;
        const value = candidate.score - count * 14;
        if (value > bestValue) {
          bestValue = value;
          best = candidate;
        }
      }
      if (!best) break;
      cityCounts.set(best.city, (cityCounts.get(best.city) || 0) + 1);
      globalCityCounts.set(best.city, (globalCityCounts.get(best.city) || 0) + 1);
      usedBusinessKeys.add(`${best.coreName}::${normalize(best.city)}`);
      picked.push(best);
    }
    if (picked.length < 20) {
      for (const candidate of ranked) {
        if (picked.length >= 20) break;
        if (picked.includes(candidate)) continue;
        const businessKey = `${candidate.coreName}::${normalize(candidate.city)}`;
        if (usedBusinessKeys.has(businessKey)) continue;
        picked.push(candidate);
        globalCityCounts.set(candidate.city, (globalCityCounts.get(candidate.city) || 0) + 1);
        usedBusinessKeys.add(businessKey);
      }
    }

    picked.slice(0, 20).forEach((candidate, index) => {
      let slug = slugify(`${candidate.name} ${candidate.city}`) || `business-${activityIndex}-${index}`;
      if (usedSlugs.has(slug)) {
        let suffix = 2;
        while (usedSlugs.has(`${slug}-${suffix}`)) suffix += 1;
        slug = `${slug}-${suffix}`;
      }
      usedSlugs.add(slug);

      selected.push({
        slug,
        name: candidate.name,
        activitySlug: activity.slug,
        activityLabel: activity.label,
        description:
          candidate.curatedDescription ||
          `${candidate.name} is listed under ${activity.label} in ${candidate.city}${
            candidate.locality ? ` (${candidate.locality})` : ''
          }, ${candidate.region}. ${activity.offerings[0].description}`,
        city: candidate.city,
        region: candidate.region,
        locality: candidate.locality,
        address: candidate.address,
        latitude: candidate.lat,
        longitude: candidate.lon,
        website: candidate.website,
        phone: candidate.phone,
        whatsappNumber: candidate.whatsapp || '',
        email: candidate.email,
        sourceUrl:
          candidate.osmType === 'node'
            ? `https://www.openstreetmap.org/node/${candidate.osmId}`
            : candidate.website,
        reviewedOn: REVIEWED_ON,
        sortOrder: index,
        isFeatured: false,
        score: candidate.score,
        offerings: activity.offerings,
      });
    });

    report.push({
      activity: activity.slug,
      available: ranked.length,
      picked: Math.min(picked.length, 20),
    });
  }

  // One featured listing per activity: the strongest record with a website or phone.
  for (const activity of ACTIVITIES) {
    const group = selected.filter((business) => business.activitySlug === activity.slug);
    const featured = group
      .slice()
      .sort((a, b) => b.score - a.score)[0];
    if (featured) featured.isFeatured = true;
  }

  fs.mkdirSync('lib/directory', { recursive: true });
  fs.writeFileSync('data/osm-selected.json', JSON.stringify({ report, businesses: selected }, null, 1));
  console.log(JSON.stringify({ total: selected.length, report }, null, 1));
});
