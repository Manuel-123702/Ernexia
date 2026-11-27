import { CATEGORY_META, categoryMeta } from '@/lib/constants/categories';
import type { DirectoryBusiness } from '@/lib/db/directory';

/** Accent-insensitive slug for city and sector landing routes. */
export function placeSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface CityEntry {
  slug: string;
  city: string;
  region: string;
  count: number;
}

export interface SectorEntry {
  slug: string;
  label: string;
  short: string;
  count: number;
}

/** Cities that actually have published businesses, most populated first. */
export function cityIndex(businesses: DirectoryBusiness[]): CityEntry[] {
  const map = new Map<string, { city: string; regions: Map<string, number>; count: number }>();

  for (const business of businesses) {
    const slug = placeSlug(business.city);
    if (!slug) continue;
    const entry = map.get(slug) ?? { city: business.city, regions: new Map(), count: 0 };
    entry.count += 1;
    if (business.region) {
      entry.regions.set(business.region, (entry.regions.get(business.region) ?? 0) + 1);
    }
    map.set(slug, entry);
  }

  return [...map.entries()]
    .map(([slug, entry]) => ({
      slug,
      city: entry.city,
      region: [...entry.regions.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Cameroon',
      count: entry.count,
    }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));
}

export function sectorIndex(businesses: DirectoryBusiness[]): SectorEntry[] {
  const counts = new Map<string, number>();
  for (const business of businesses) {
    counts.set(business.categorySlug, (counts.get(business.categorySlug) ?? 0) + 1);
  }
  return CATEGORY_META.filter((category) => (counts.get(category.slug) ?? 0) > 0)
    .map((category) => ({
      slug: category.slug,
      label: category.label,
      short: category.short,
      count: counts.get(category.slug) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface CityLanding {
  slug: string;
  city: string;
  region: string;
  businesses: DirectoryBusiness[];
  sectors: { slug: string; label: string; short: string; count: number; accent: string }[];
  otherCities: CityEntry[];
}

export function cityLanding(businesses: DirectoryBusiness[], slug: string): CityLanding | null {
  const index = cityIndex(businesses);
  const match = index.find((entry) => entry.slug === slug);
  if (!match) return null;

  const inCity = businesses.filter((business) => placeSlug(business.city) === slug);
  const sectorCounts = new Map<string, number>();
  for (const business of inCity) {
    sectorCounts.set(business.categorySlug, (sectorCounts.get(business.categorySlug) ?? 0) + 1);
  }

  return {
    slug,
    city: match.city,
    region: match.region,
    businesses: inCity
      .slice()
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name)),
    sectors: [...sectorCounts.entries()]
      .map(([categorySlug, count]) => {
        const meta = categoryMeta(categorySlug);
        return {
          slug: categorySlug,
          label: meta.label,
          short: meta.short,
          accent: meta.accent,
          count,
        };
      })
      .sort((a, b) => b.count - a.count),
    otherCities: index.filter((entry) => entry.slug !== slug).slice(0, 12),
  };
}

export interface SectorLanding {
  slug: string;
  label: string;
  short: string;
  blurb: string;
  accent: string;
  icon: string;
  businesses: DirectoryBusiness[];
  cities: { slug: string; city: string; count: number }[];
  relatedSectors: SectorEntry[];
}

export function sectorLanding(businesses: DirectoryBusiness[], slug: string): SectorLanding | null {
  const meta = categoryMeta(slug);
  if (!meta || meta.slug !== slug) return null;

  const inSector = businesses.filter((business) => business.categorySlug === slug);
  if (inSector.length === 0) return null;

  const cityCounts = new Map<string, { city: string; count: number }>();
  for (const business of inSector) {
    const citySlug = placeSlug(business.city);
    if (!citySlug) continue;
    const entry = cityCounts.get(citySlug) ?? { city: business.city, count: 0 };
    entry.count += 1;
    cityCounts.set(citySlug, entry);
  }

  return {
    slug,
    label: meta.label,
    short: meta.short,
    blurb: meta.blurb,
    accent: meta.accent,
    icon: meta.icon,
    businesses: inSector
      .slice()
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name)),
    cities: [...cityCounts.entries()]
      .map(([citySlug, entry]) => ({ slug: citySlug, city: entry.city, count: entry.count }))
      .sort((a, b) => b.count - a.count),
    relatedSectors: sectorIndex(businesses)
      .filter((entry) => entry.slug !== slug)
      .slice(0, 8),
  };
}
