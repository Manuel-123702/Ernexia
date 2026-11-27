import type { Metadata } from 'next';
import { SavedConsole } from '@/components/nova/saved/saved-console';

export const metadata: Metadata = {
  title: 'Saved companies',
  description:
    'Your ERNEXIA shortlist. Saved in your browser, shareable with a link, and never tied to an account.',
  robots: { index: false, follow: true },
};

export default function SavedPage({
  searchParams,
}: {
  searchParams: { items?: string | string[] };
}) {
  const raw = Array.isArray(searchParams.items) ? searchParams.items[0] : searchParams.items;
  const sharedSlugs =
    typeof raw === 'string' && raw.trim()
      ? raw
          .split(',')
          .map((slug) => slug.trim())
          .filter(Boolean)
          .slice(0, 60)
      : null;

  return <SavedConsole sharedSlugs={sharedSlugs} />;
}
