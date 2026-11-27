/**
 * ERNEXIA business activity taxonomy — thirty real Cameroonian business
 * activities, each populated with twenty source-backed companies.
 *
 * This is reference data, not an access gate: any business in any Cameroonian
 * town can register under any activity. These constants provide ordering,
 * iconography and visual accents for the public experience even when the
 * database is cold/offline.
 */
import { DIRECTORY_ACTIVITIES } from '@/lib/directory/activities';
import type { ActivityIcon, CategoryAccent } from '@/lib/directory/types';

export type { CategoryAccent, ActivityIcon };

export interface CategoryMeta {
  slug: string;
  label: string;
  short: string;
  blurb: string;
  accent: CategoryAccent;
  icon: ActivityIcon | 'shapes';
}

export const CATEGORY_META: CategoryMeta[] = DIRECTORY_ACTIVITIES.map((activity) => ({
  slug: activity.slug,
  label: activity.label,
  short: activity.short,
  blurb: activity.blurb,
  accent: activity.accent,
  icon: activity.icon,
}));

export const CATEGORY_BY_SLUG: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORY_META.map((category) => [category.slug, category]),
);

const FALLBACK_CATEGORY: CategoryMeta = {
  slug: 'other',
  label: 'Other',
  short: 'More',
  blurb: 'New and emerging activities across Cameroon.',
  accent: 'blue',
  icon: 'shapes',
};

export function categoryMeta(slug?: string | null): CategoryMeta {
  return (slug && CATEGORY_BY_SLUG[slug]) || FALLBACK_CATEGORY;
}

/** Number of catalogue examples published per activity. */
export const ACTIVITY_OFFERING_COUNT = 2;
