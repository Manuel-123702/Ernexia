/**
 * Curated editorial imagery for atmospheric, image-led discovery.
 *
 * All photographs are sourced from Unsplash's CDN with optimized parameters.
 * Applied as CSS background layers with gradients so slow or blocked networks
 * never leave an empty gap in the layout.
 */

const UNSPLASH = 'https://images.unsplash.com';

function photo(id: string, width = 1200): string {
  return `${UNSPLASH}/${id}?auto=format&fit=crop&w=${width}&q=75`;
}

export const HERO_IMAGES = {
  skyline: photo('photo-1486406146926-c627a92ad1ab', 1800),
  market: photo('photo-1441986300917-64674bd600d8', 1600),
  studio: photo('photo-1521737604893-d14cc237f11d', 1600),
  fabric: photo('photo-1483985988355-763728e1935b', 1200),
  businessMeeting: photo('photo-1531482615713-2afd69097998', 1400),
};

export const CATEGORY_IMAGES: Record<string, string> = {
  'car-sales-rental': photo('photo-1492144534655-ae79c964c9d7', 1000),
  'auto-repair-parts': photo('photo-1487754180451-c456f719a1fc', 1000),
  'electronics-appliances': photo('photo-1593784991095-a205069470b6', 1000),
  'phones-accessories': photo('photo-1511707171634-5f897ff02aa9', 1000),
  'fashion-tailoring': photo('photo-1445205170230-053b83016050', 1000),
  'shoes-leather': photo('photo-1549298916-b41d501d3772', 1000),
  'furniture-decor': photo('photo-1555041469-a586c61ea9bc', 1000),
  'building-materials': photo('photo-1530124566582-a618bc2615dc', 1000),
  'supermarkets-groceries': photo('photo-1542838132-92c53300491e', 1000),
  'restaurants-fast-food': photo('photo-1517248135467-4c7edcad34c4', 1000),
  'cafes-bakeries': photo('photo-1554118811-1e0d58224f24', 1000),
  'hotels-stays': photo('photo-1566073771259-6a8506099945', 1000),
  pharmacies: photo('photo-1587854692152-cbe660dbde88', 1000),
  'beauty-cosmetics': photo('photo-1522335789203-aabd1fc54bc9', 1000),
  'hair-barbering': photo('photo-1560066984-138dadb4c035', 1000),
  'it-computer-services': photo('photo-1496181133206-80ce9b88a853', 1000),
  'printing-branding': photo('photo-1503694978374-8a2fa686963a', 1000),
  'travel-agencies': photo('photo-1436491865332-7a61a109cc05', 1000),
  'banks-microfinance': photo('photo-1486406146926-c627a92ad1ab', 1000),
  insurance: photo('photo-1450101499163-c8848c66ca85', 1000),
  'clinics-hospitals': photo('photo-1519494026892-80bbd2d6fd0d', 1000),
  'schools-training': photo('photo-1503676260728-1c00da094a0b', 1000),
  'construction-trades': photo('photo-1504307651254-35680f356dfd', 1000),
  'laundry-cleaning': photo('photo-1545173168-9f1947eebb7f', 1000),
  'farm-supplies': photo('photo-1500937386664-56d1dfef3854', 1000),
  'solar-electrical': photo('photo-1509391366360-2e959784a276', 1000),
  'medical-supplies-optics': photo('photo-1576091160399-112ba8d25d1d', 1000),
  'books-stationery': photo('photo-1524995997946-a1c2e315a42f', 1000),
  'pets-veterinary': photo('photo-1548199973-03cce0bbc87b', 1000),
  'bars-nightlife': photo('photo-1514933651103-005eec06c04b', 1000),
};

/**
 * Dedicated product-level photography covering all 30 business activities.
 */
export const PRODUCT_IMAGES: Record<string, string> = {
  'car-sales-rental': photo('photo-1503376780353-7e6692767b70', 800), // luxury vehicles
  'auto-repair-parts': photo('photo-1486262715619-67b85e0b08d3', 800), // spare parts, brakes
  'electronics-appliances': photo('photo-1546868871-7041f2a55e12', 800), // smart watches & TVs
  'phones-accessories': photo('photo-1511707171634-5f897ff02aa9', 800), // smartphones & earphones
  'fashion-tailoring': photo('photo-1558769132-cb1aea458c5e', 800), // modern fashion clothing
  'shoes-leather': photo('photo-1549298916-b41d501d3772', 800), // premium leather shoes
  'furniture-decor': photo('photo-1538688525198-9b88f6f53126', 800), // wooden sofa & coffee table
  'building-materials': photo('photo-1504307651254-35680f356dfd', 800), // construction tools & cement
  'supermarkets-groceries': photo('photo-1542838132-92c53300491e', 800), // fresh groceries
  'restaurants-fast-food': photo('photo-1504674900247-0877df9cc836', 800), // gourmet dishes
  'cafes-bakeries': photo('photo-1509440159596-0249088772ff', 800), // fresh bakery bread & pastries
  'hotels-stays': photo('photo-1582719478250-c89cae4dc85b', 800), // luxury suite amenities
  pharmacies: photo('photo-1471864190281-a93a3070b6de', 800), // vitamins & prescription meds
  'beauty-cosmetics': photo('photo-1522337360788-8b13dee7a37e', 800), // cosmetics & fragrances
  'hair-barbering': photo('photo-1527799820374-dcf8d9d4a388', 800), // grooming tools & styling pomade
  'it-computer-services': photo('photo-1517336714731-489689fd1ca8', 800), // modern laptops & monitors
  'printing-branding': photo('photo-1589829545856-d10d557cf95f', 800), // corporate brochures & prints
  'travel-agencies': photo('photo-1488646953014-85cb44e25828', 800), // luggage, boarding & travel gear
  'banks-microfinance': photo('photo-1563986768609-322da13575f3', 800), // smart POS cards & financial tech
  insurance: photo('photo-1450101499163-c8848c66ca85', 800), // policy binders & verified documents
  'clinics-hospitals': photo('photo-1584515979956-d9f6e5d09982', 800), // clinical thermometers & tests
  'schools-training': photo('photo-1497633762265-9d179a990aa6', 800), // textbooks & academic supplies
  'construction-trades': photo('photo-1581244277943-fe4a9c777189', 800), // power drills & toolboxes
  'laundry-cleaning': photo('photo-1582735689369-4fe89db7114c', 800), // clean pressed garments & detergents
  'farm-supplies': photo('photo-1592417817098-8f3d69109853', 800), // seeds, organic grains & fertilizer
  'solar-electrical': photo('photo-1509391366360-2e959784a276', 800), // solar PV cells & inverters
  'medical-supplies-optics': photo('photo-1574258495973-f010dfbb5371', 800), // optical designer frames & lenses
  'books-stationery': photo('photo-1544716278-ca5e3f4abd8c', 800), // hardbound books & journals
  'pets-veterinary': photo('photo-1601758228041-f3b2795255f1', 800), // pet nutritious food & accessories
  'bars-nightlife': photo('photo-1510812431401-41d2bd2722f3', 800), // craft wines & artisanal spirits
};

/**
 * Dedicated service-level photography covering all 30 business activities.
 */
export const SERVICE_IMAGES: Record<string, string> = {
  'car-sales-rental': photo('photo-1449965408869-eaa3f722e40d', 800), // chauffeur & rental car service
  'auto-repair-parts': photo('photo-1619642751034-765dfdf7c58e', 800), // mechanic diagnosing engine
  'electronics-appliances': photo('photo-1581092160607-ee22621dd758', 800), // technician servicing circuit board
  'phones-accessories': photo('photo-1580910051074-3eb694886505', 800), // mobile screen repair bench
  'fashion-tailoring': photo('photo-1594938298603-c8148c4dae35', 800), // tailor measuring garment
  'shoes-leather': photo('photo-1512436991641-6745cdb1723f', 800), // cobbler stitching leather goods
  'furniture-decor': photo('photo-1618221195710-dd6b41faaea6', 800), // interior designer styling space
  'building-materials': photo('photo-1541888946425-d0fbb1861564', 800), // construction architecture review
  'supermarkets-groceries': photo('photo-1583258292688-d0213dc5a3a8', 800), // grocery home delivery packing
  'restaurants-fast-food': photo('photo-1555396273-367ea4eb4db5', 800), // chef plating fine dining
  'cafes-bakeries': photo('photo-1501339847302-ac426a4a7cbb', 800), // barista pouring latte art
  'hotels-stays': photo('photo-1566073771259-6a8506099945', 800), // concierge checking guest in
  pharmacies: photo('photo-1576602976047-174e57a47881', 800), // pharmacist advising customer
  'beauty-cosmetics': photo('photo-1560750588-73207b1ef5b8', 800), // esthetician facial treatment
  'hair-barbering': photo('photo-1503951914875-452162b0f3f1', 800), // barber styling with precision
  'it-computer-services': photo('photo-1531482615713-2afd69097998', 800), // IT engineer configuring cloud network
  'printing-branding': photo('photo-1563986768609-322da13575f3', 800), // brand studio color proofing
  'travel-agencies': photo('photo-1436491865332-7a61a109cc05', 800), // travel booking consultation
  'banks-microfinance': photo('photo-1454165804606-c3d57bc86b40', 800), // commercial loan advisory
  insurance: photo('photo-1450101499163-c8848c66ca85', 800), // insurance claim underwriting
  'clinics-hospitals': photo('photo-1579684385127-1ef15d508118', 800), // doctor consultation room
  'schools-training': photo('photo-1524178232363-1fb2b075b655', 800), // classroom vocational training
  'construction-trades': photo('photo-1621905251189-08b45d6a269e', 800), // certified electrician installing
  'laundry-cleaning': photo('photo-1517677208171-0bc6725a3e60', 800), // commercial dry cleaning press
  'farm-supplies': photo('photo-1574943320219-553eb213f72d', 800), // agronomist soil testing
  'solar-electrical': photo('photo-1508873696983-2df5293cb325', 800), // solar installer securing roof array
  'medical-supplies-optics': photo('photo-1579165466791-78822d31e1a0', 800), // optometrist eye examination
  'books-stationery': photo('photo-1521587760476-6c12a4b040da', 800), // library reading & document binding
  'pets-veterinary': photo('photo-1576201836106-db1758fd1c97', 800), // veterinarian examining dog
  'bars-nightlife': photo('photo-1470337458703-46ad1756a187', 800), // mixologist creating cocktail
};

/**
 * Authentic avatars for realistic Cameroon seller profiles and testimonials.
 */
export const USER_AVATARS = [
  photo('photo-1534528741775-53994a69daeb', 400),
  photo('photo-1507003211169-0a1dd7228f2d', 400),
  photo('photo-1500648767791-00dcc994a43e', 400),
  photo('photo-1573496359142-b8d87734a5a2', 400),
  photo('photo-1580489944761-15a19d654956', 400),
  photo('photo-1539571696357-5a69c17a67c6', 400),
];

export function categoryImage(slug: string): string | undefined {
  return CATEGORY_IMAGES[slug];
}

/**
 * Deterministically returns a distinct, high-quality photograph for any business based on its slug.
 * This guarantees cards in the same category don't all show the exact same image.
 */
export const DIVERSE_GALLERY: string[] = [
  photo('photo-1492144534655-ae79c964c9d7', 1000), // modern luxury car showroom
  photo('photo-1558769132-cb1aea458c5e', 1000), // modern colorful clothing studio
  photo('photo-1542838132-92c53300491e', 1000), // fresh bustling market aisle
  photo('photo-1517248135467-4c7edcad34c4', 1000), // contemporary restaurant dining
  photo('photo-1504307651254-35680f356dfd', 1000), // engineer inspecting construction
  photo('photo-1531482615713-2afd69097998', 1000), // African business team meeting in modern office
  photo('photo-1509391366360-2e959784a276', 1000), // solar clean energy installation
  photo('photo-1522337360788-8b13dee7a37e', 1000), // premium cosmetics and organic beauty
  photo('photo-1560066984-138dadb4c035', 1000), // modern barber salon shop
  photo('photo-1581092160607-ee22621dd758', 1000), // precision electronics engineering
  photo('photo-1555041469-a586c61ea9bc', 1000), // luxury interior furniture & decor
  photo('photo-1486406146926-c627a92ad1ab', 1000), // corporate commercial bank architecture
  photo('photo-1587854692152-cbe660dbde88', 1000), // licensed pharmacy medicine store
  photo('photo-1503676260728-1c00da094a0b', 1000), // modern academy & training center
  photo('photo-1549298916-b41d501d3772', 1000), // bespoke leather shoes & craft
  photo('photo-1511707171634-5f897ff02aa9', 1000), // smartphone tech & accessories boutique
  photo('photo-1554118811-1e0d58224f24', 1000), // specialty artisanal cafe
  photo('photo-1566073771259-6a8506099945', 1000), // boutique luxury hotel entrance
  photo('photo-1500937386664-56d1dfef3854', 1000), // green agri-farm & supplies
  photo('photo-1545173168-9f1947eebb7f', 1000), // industrial eco laundry & dry cleaning
  photo('photo-1503694978374-8a2fa686963a', 1000), // digital printing & brand design agency
  photo('photo-1576091160399-112ba8d25d1d', 1000), // clinic optics & eye wellness
  photo('photo-1519494026892-80bbd2d6fd0d', 1000), // hospital medical care consultation
  photo('photo-1524995997946-a1c2e315a42f', 1000), // bookshop & office stationery
  photo('photo-1514933651103-005eec06c04b', 1000), // chic lounge & evening atmosphere
  photo('photo-1487754180451-c456f719a1fc', 1000), // automotive repair workshop
  photo('photo-1436491865332-7a61a109cc05', 1000), // international travel & flight agency
  photo('photo-1582735689369-4fe89db7114c', 1000), // textile press and fashion boutique
  photo('photo-1538688525198-9b88f6f53126', 1000), // woodcraft & home styling
  photo('photo-1510812431401-41d2bd2722f3', 1000), // hospitality cocktail & lounge
];

export function getBusinessImage(slug: string, categorySlug: string): string {
  // Use slug hash to deterministically vary images across businesses
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash << 5) - hash + slug.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % DIVERSE_GALLERY.length;
  // If first hash picks the category default, use diverse pool for distinct visual identity
  return DIVERSE_GALLERY[index] ?? CATEGORY_IMAGES[categorySlug] ?? HERO_IMAGES.studio;
}

/**
 * Retrieves the most contextually relevant image for a product or service offering.
 */
export function getOfferingImage(
  categorySlug: string,
  kind: 'product' | 'service',
): string {
  if (kind === 'product') {
    return PRODUCT_IMAGES[categorySlug] ?? CATEGORY_IMAGES[categorySlug] ?? HERO_IMAGES.studio;
  }
  return SERVICE_IMAGES[categorySlug] ?? CATEGORY_IMAGES[categorySlug] ?? HERO_IMAGES.businessMeeting;
}
