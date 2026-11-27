import { cache } from 'react';
import { withDbTimeout } from '@/lib/db/prisma';
import type { DirectoryBusiness } from '@/lib/db/directory';
import { DIRECTORY_ACTIVITIES, DIRECTORY_BUSINESSES } from '@/lib/directory';
import { CATEGORY_META, categoryMeta } from '@/lib/constants/categories';
import { CAMEROON_REGIONS } from '@/lib/cameroon-geography';

export type DataSource = 'database' | 'editorial';

export interface PublicDirectory {
  businesses: DirectoryBusiness[];
  source: DataSource;
  fetchedAt: string;
  degraded: boolean;
}

const OVERLAY_TTL_MS = 5 * 60_000;
const EDITORIAL_OWNER_EMAIL = 'directory@ernexia.cm';
let overlayMemo: { rows: DirectoryBusiness[]; source: DataSource; expires: number } = {
  rows: [],
  source: 'editorial',
  expires: 0,
};
let overlayInFlight = false;

/**
 * Live seller listings (everything not owned by the editorial service account).
 * This is the only directory data that can differ from the published snapshot,
 * so it is the only thing we read from the database for discovery. The read
 * always happens in the background — a cold Neon compute can take 30s+ to
 * accept its first connection, and no page may wait for that. Listings appear
 * as soon as the retry loop succeeds.
 */
function refreshLiveListings() {
  if (overlayInFlight) return;
  overlayInFlight = true;

  void (async () => {
    const { toDirectoryBusiness } = await import('@/lib/db/directory');
    const { createBackgroundClient } = await import('@/lib/db/prisma');
    const prisma = createBackgroundClient();
    if (!prisma) return;

    // The first pooled connection after suspend reliably times out; a retry
    // succeeds. Retry a few times with a fixed, bounded delay.
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const rows = await prisma.business.findMany({
          where: {
            status: 'ACTIVE',
            owner: { email: { not: EDITORIAL_OWNER_EMAIL } },
          },
          include: {
            category: true,
            products: { where: { status: 'PUBLISHED' }, orderBy: { sortOrder: 'asc' } },
            services: { where: { status: 'PUBLISHED' }, orderBy: { sortOrder: 'asc' } },
          },
          orderBy: { createdAt: 'desc' },
          take: 200,
        });
        overlayMemo = {
          rows: rows.map((row) => toDirectoryBusiness(row)),
          source: 'database',
          expires: Date.now() + OVERLAY_TTL_MS,
        };
        await prisma.$disconnect().catch(() => {});
        return;
      } catch (error) {
        if (attempt === 4) {
          console.error('[ernexia] live listings unavailable, using published snapshot only:', {
            message: error instanceof Error ? error.message : String(error),
          });
          overlayMemo = { ...overlayMemo, expires: Date.now() + 60_000 };
          await prisma.$disconnect().catch(() => {});
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 2500 * attempt));
      }
    }
  })().finally(() => {
    overlayInFlight = false;
  });
}

/**
 * Public discovery data. The 600-company editorial snapshot is published,
 * source-backed data committed with the app, so it renders instantly. Live
 * seller listings from Prisma/Neon are merged on top as soon as the background
 * read succeeds. Provenance is reported in `source`/`degraded`.
 */
export async function getPublicDirectory(): Promise<PublicDirectory> {
  if (Date.now() >= overlayMemo.expires) refreshLiveListings();
  const overlaySlugs = new Set(overlayMemo.rows.map((row) => row.slug));
  const businesses = [
    ...overlayMemo.rows,
    ...editorialDirectory().filter((business) => !overlaySlugs.has(business.slug)),
  ];

  return {
    businesses,
    source: overlayMemo.source,
    fetchedAt: new Date().toISOString(),
    degraded: overlayMemo.source !== 'database',
  };
}

export const getPublicDirectoryCached = cache(getPublicDirectory);

const businessCache = new Map<string, { business: DirectoryBusiness; expires: number }>();
const BUSINESS_TTL_MS = 5 * 60_000;

function refreshBusiness(slug: string) {
  void (async () => {
    try {
      const { getDirectoryBusinessBySlug } = await import('@/lib/db/directory');
      const business = await getDirectoryBusinessBySlug(slug);
      if (business) {
        businessCache.set(slug, { business, expires: Date.now() + BUSINESS_TTL_MS });
      }
    } catch {
      /* keep the editorial snapshot */
    }
  })();
}

export async function getPublicBusiness(slug: string): Promise<{
  business: DirectoryBusiness | null;
  source: DataSource;
}> {
  const cached = businessCache.get(slug);
  if (cached && cached.expires > Date.now()) {
    return { business: cached.business, source: 'database' };
  }

  const editorial = editorialDirectory().find((item) => item.slug === slug) ?? null;
  if (editorial) {
    refreshBusiness(slug);
    return { business: editorial, source: 'editorial' };
  }

  // A slug outside the published editorial set can only come from the database
  // (a seller-created listing), so this one lookup is worth waiting for.
  try {
    const { getDirectoryBusinessBySlug } = await import('@/lib/db/directory');
    const business = await withDbTimeout(getDirectoryBusinessBySlug(slug), 10000);
    if (business) {
      businessCache.set(slug, { business, expires: Date.now() + BUSINESS_TTL_MS });
      return { business, source: 'database' };
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[ernexia] business lookup fallback for slug:', slug);
    }
  }
  return { business: null, source: 'editorial' };
}

let editorialCache: DirectoryBusiness[] | null = null;

/**
 * Map the generated, source-backed directory into the public directory shape.
 * This is the published editorial snapshot and doubles as the zero-latency
 * cache the site serves while the database refresh runs in the background.
 */
export function editorialDirectory(): DirectoryBusiness[] {
  if (editorialCache) return editorialCache;
  const labels = new Map(DIRECTORY_ACTIVITIES.map((activity) => [activity.slug, activity.label]));

  const rows = DIRECTORY_BUSINESSES.slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((business) => ({
      id: `editorial-${business.slug}`,
      slug: business.slug,
      name: business.name,
      sector: labels.get(business.activitySlug) ?? business.activityLabel,
      categorySlug: business.activitySlug,
      city: business.city,
      region: business.region,
      locality: business.locality ?? undefined,
      address: business.address ?? undefined,
      latitude: business.latitude ?? undefined,
      longitude: business.longitude ?? undefined,
      description: business.description,
      whatsappNumber: business.whatsappNumber,
      phone: business.phone ?? undefined,
      email: business.email ?? undefined,
      website: business.website ?? undefined,
      logoUrl: undefined,
      coverImageUrl: undefined,
      isFeatured: business.isFeatured,
      verifiedBadge: false,
      sourceUrl: business.sourceUrl,
      reviewedOn: business.reviewedOn,
      offerings: business.offerings.map((offering, index) => ({
        id: `${business.slug}-${offering.kind}-${index + 1}`,
        kind: offering.kind,
        name: offering.title,
        description: offering.description,
        price: null,
        currency: 'XAF',
        sortOrder: index + 1,
      })),
    }));

  editorialCache = rows;
  return rows;
}

export interface CategorySummary {
  slug: string;
  label: string;
  short: string;
  blurb: string;
  accent: string;
  icon: string;
  count: number;
}

export function categorySummary(businesses: DirectoryBusiness[]): CategorySummary[] {
  const counts = new Map<string, number>();
  for (const business of businesses) {
    counts.set(business.categorySlug, (counts.get(business.categorySlug) ?? 0) + 1);
  }
  const order = new Map(CATEGORY_META.map((category, index) => [category.slug, index]));
  return CATEGORY_META.map((category) => ({
    slug: category.slug,
    label: category.label,
    short: category.short,
    blurb: category.blurb,
    accent: category.accent,
    icon: category.icon,
    count: counts.get(category.slug) ?? 0,
  })).sort(
    (a, b) =>
      b.count - a.count ||
      (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0),
  );
}

export interface RegionSummary {
  region: string;
  count: number;
  cities: { city: string; count: number }[];
  top: DirectoryBusiness[];
}

export function regionSummary(businesses: DirectoryBusiness[]): RegionSummary[] {
  return CAMEROON_REGIONS.map((region) => {
    const inRegion = businesses.filter((business) => business.region === region);
    const cityCounts = new Map<string, number>();
    for (const business of inRegion) {
      cityCounts.set(business.city, (cityCounts.get(business.city) ?? 0) + 1);
    }
    return {
      region,
      count: inRegion.length,
      cities: [...cityCounts.entries()]
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count),
      top: inRegion.slice(0, 4),
    } satisfies RegionSummary;
  });
}

export interface DiscoveryItem {
  type: 'business' | 'category' | 'region';
  title: string;
  subtitle: string;
  href: string;
  accent?: string;
  keywords: string;
}

/** Lightweight index for the command palette and hero search. */
export async function getDiscoveryIndex(): Promise<DiscoveryItem[]> {
  const { businesses } = await getPublicDirectory();
  const items: DiscoveryItem[] = businesses.map((business) => ({
    type: 'business',
    title: business.name,
    subtitle: `${categoryMeta(business.categorySlug).short} · ${business.city}`,
    href: `/business/${business.slug}`,
    accent: categoryMeta(business.categorySlug).accent,
    keywords: [business.name, business.city, business.region, business.sector, ...business.offerings.map((o) => o.name)]
      .join(' ')
      .toLowerCase(),
  }));

  for (const category of categorySummary(businesses)) {
    items.push({
      type: 'category',
      title: category.label,
      subtitle: `${category.count} ${category.count === 1 ? 'business' : 'businesses'} · Sector`,
      href: `/explore?category=${category.slug}`,
      accent: category.accent,
      keywords: `${category.label} ${category.short} ${category.blurb}`.toLowerCase(),
    });
  }

  for (const region of regionSummary(businesses).filter((entry) => entry.count > 0)) {
    items.push({
      type: 'region',
      title: region.region,
      subtitle: `${region.count} ${region.count === 1 ? 'business' : 'businesses'} · Region`,
      href: `/explore?region=${encodeURIComponent(region.region)}`,
      keywords: `${region.region} ${region.cities.map((city) => city.city).join(' ')}`.toLowerCase(),
    });
  }

  return items;
}

/** Platform metrics used by public dashboards — all computed from published records. */
export async function getPlatformPulse(directory: PublicDirectory) {
  const businesses = directory.businesses;
  const offerings = businesses.reduce((total, business) => total + business.offerings.length, 0);
  const regions = new Set(businesses.map((business) => business.region).filter(Boolean));
  const cities = new Set(businesses.map((business) => business.city).filter(Boolean));
  const categories = new Set(businesses.map((business) => business.categorySlug).filter(Boolean));

  // Catalogue counts come from the published directory itself, so they are
  // always real and never wait on the database.
  const liveProducts = businesses.reduce(
    (total, business) =>
      total + business.offerings.filter((offering) => offering.kind === 'product').length,
    0,
  );
  const liveServices = businesses.reduce(
    (total, business) =>
      total + business.offerings.filter((offering) => offering.kind === 'service').length,
    0,
  );

  return {
    businesses: businesses.length,
    offerings,
    regions: regions.size,
    cities: cities.size,
    categories: categories.size,
    sellers: 0,
    products: liveProducts,
    services: liveServices,
    editorial: directory.source === 'editorial',
  };
}
