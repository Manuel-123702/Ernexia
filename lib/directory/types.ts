/**
 * Types for the ERNEXIA public business directory.
 *
 * Every record below was compiled from OpenStreetMap nodes/ways that resolve to
 * a documented Cameroonian city, plus a small set of source-verified national
 * anchors used where OSM coverage is thin. Nothing here is invented: names,
 * locations, websites and phone numbers are copied from the cited source.
 */

export type CategoryAccent =
  | 'blue'
  | 'cyan'
  | 'solar'
  | 'plasma'
  | 'lime'
  | 'rose'
  | 'emerald'
  | 'indigo';

export type ActivityIcon =
  | 'car'
  | 'wrench'
  | 'tv'
  | 'smartphone'
  | 'shirt'
  | 'footprints'
  | 'sofa'
  | 'hammer'
  | 'shopping-basket'
  | 'utensils'
  | 'coffee'
  | 'hotel'
  | 'pill'
  | 'sparkles'
  | 'scissors'
  | 'monitor'
  | 'printer'
  | 'plane'
  | 'landmark'
  | 'shield'
  | 'stethoscope'
  | 'graduation'
  | 'hardhat'
  | 'washing-machine'
  | 'sprout'
  | 'sun'
  | 'glasses'
  | 'book-open'
  | 'paw-print'
  | 'wine';

/** A catalogue example belonging to an activity — never a per-company claim. */
export interface DirectoryOfferingSeed {
  kind: 'product' | 'service';
  title: string;
  description: string;
}

export interface DirectoryActivity {
  slug: string;
  label: string;
  short: string;
  blurb: string;
  accent: CategoryAccent;
  icon: ActivityIcon;
  tags: [string, string][];
  offerings: DirectoryOfferingSeed[];
}

export interface DirectoryRecord {
  slug: string;
  name: string;
  activitySlug: string;
  activityLabel: string;
  description: string;
  city: string;
  region: string;
  locality: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  website: string | null;
  phone: string | null;
  whatsappNumber: string;
  email: string | null;
  sourceUrl: string;
  reviewedOn: string;
  sortOrder: number;
  isFeatured: boolean;
  offerings: DirectoryOfferingSeed[];
}
