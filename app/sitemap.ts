import type { MetadataRoute } from 'next';
import { categorySummary, getPublicDirectory } from '@/lib/data/public';
import { cityIndex, sectorIndex } from '@/lib/data/landing';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export const revalidate = 3600;

const STATIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}[] = [
  { path: '', priority: 1, changeFrequency: 'daily' },
  { path: '/explore', priority: 0.95, changeFrequency: 'daily' },
  { path: '/categories', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/pricing', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/faq', priority: 0.55, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.35, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.35, changeFrequency: 'yearly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const directory = await getPublicDirectory();

    for (const business of directory.businesses) {
      entries.push({
        url: `${siteUrl}/business/${business.slug}`,
        changeFrequency: 'weekly',
        priority: business.isFeatured ? 0.8 : 0.65,
      });
    }

    for (const category of categorySummary(directory.businesses)) {
      entries.push({
        url: `${siteUrl}/explore?category=${category.slug}`,
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }

    for (const city of cityIndex(directory.businesses)) {
      entries.push({
        url: `${siteUrl}/city/${city.slug}`,
        changeFrequency: 'weekly',
        priority: city.count >= 20 ? 0.7 : 0.55,
      });
    }

    for (const sector of sectorIndex(directory.businesses)) {
      entries.push({
        url: `${siteUrl}/sector/${sector.slug}`,
        changeFrequency: 'weekly',
        priority: sector.count >= 20 ? 0.7 : 0.55,
      });
    }
  } catch {
    // Discovery stays usable through the editorial fallback; a sitemap without
    // business URLs is still valid and must never break the build.
  }

  return entries;
}
