import { DIRECTORY_ACTIVITIES } from './activities';
import { DIRECTORY_BUSINESSES } from './businesses';
import type { DirectoryActivity, DirectoryRecord } from './types';

export type { DirectoryActivity, DirectoryOfferingSeed, DirectoryRecord, ActivityIcon, CategoryAccent } from './types';
export { DIRECTORY_ACTIVITIES, DIRECTORY_BUSINESSES };

export const DIRECTORY_REVIEWED_ON = DIRECTORY_BUSINESSES[0]?.reviewedOn ?? '';
export const DIRECTORY_ACTIVITY_COUNT = DIRECTORY_ACTIVITIES.length;
export const DIRECTORY_BUSINESS_COUNT = DIRECTORY_BUSINESSES.length;

const ACTIVITY_BY_SLUG = new Map(DIRECTORY_ACTIVITIES.map((activity) => [activity.slug, activity]));
const BUSINESS_BY_SLUG = new Map(DIRECTORY_BUSINESSES.map((business) => [business.slug, business]));

export function directoryActivity(slug?: string | null): DirectoryActivity | undefined {
  return slug ? ACTIVITY_BY_SLUG.get(slug) : undefined;
}

export function directoryBusiness(slug?: string | null): DirectoryRecord | undefined {
  return slug ? BUSINESS_BY_SLUG.get(slug) : undefined;
}

export function businessesForActivity(slug: string): DirectoryRecord[] {
  return DIRECTORY_BUSINESSES.filter((business) => business.activitySlug === slug).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

export function featuredDirectoryBusinesses(): DirectoryRecord[] {
  return DIRECTORY_BUSINESSES.filter((business) => business.isFeatured);
}

export function activityCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const business of DIRECTORY_BUSINESSES) {
    counts.set(business.activitySlug, (counts.get(business.activitySlug) ?? 0) + 1);
  }
  return counts;
}

export function directoryLocalitySummary() {
  const cities = new Set(DIRECTORY_BUSINESSES.map((business) => business.city));
  const regions = new Set(DIRECTORY_BUSINESSES.map((business) => business.region));
  return { cities: cities.size, regions: regions.size };
}
