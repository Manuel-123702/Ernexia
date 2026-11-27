import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, BadgeCheck, Compass, MapPin, Search, Sparkles } from 'lucide-react';
import { ExploreControls } from '@/components/nova/explore/explore-controls';
import { BusinessCard, BusinessRow } from '@/components/nova/business-card';
import { Reveal } from '@/components/nova/reveal';
import {
  categorySummary,
  getPublicDirectory,
  regionSummary,
  type CategorySummary,
} from '@/lib/data/public';
import { CAMEROON_REGIONS } from '@/lib/cameroon-geography';
import { placeSlug, cityIndex } from '@/lib/data/landing';
import type { DirectoryBusiness } from '@/lib/db/directory';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Explore the directory',
  description:
    'Search every ERNEXIA business, product and service across Cameroon. Filter by region, activity and featured companies.',
};

const PAGE_SIZE = 24;

interface ExploreSearchParams {
  q?: string;
  region?: string;
  city?: string;
  category?: string;
  filter?: string;
  view?: string;
  page?: string;
}

function matchesQuery(business: DirectoryBusiness, query: string): boolean {
  if (!query) return true;
  const haystack = [
    business.name,
    business.description,
    business.city,
    business.region,
    business.sector,
    ...business.offerings.map((offering) => `${offering.name} ${offering.description}`),
  ]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: ExploreSearchParams;
}) {
  const directory = await getPublicDirectory();
  const categories = categorySummary(directory.businesses);
  const regions = regionSummary(directory.businesses);
  const editorial = directory.source === 'editorial';

  const q = (searchParams.q ?? '').trim();
  const region = searchParams.region ?? '';
  const city = (searchParams.city ?? '').trim();
  const category = searchParams.category ?? '';
  const featured = searchParams.filter === 'featured';
  const view = searchParams.view === 'list' ? 'list' : 'grid';
  const citySlug = city ? placeSlug(city) : '';

  let results = directory.businesses.filter((business) => {
    if (region && business.region !== region) return false;
    if (citySlug && placeSlug(business.city) !== citySlug) return false;
    if (category && business.categorySlug !== category) return false;
    return matchesQuery(business, q);
  });

  if (featured) {
    results = results.filter((business) => business.isFeatured);
  }

  const matched = results.length;
  const totalPages = Math.max(1, Math.ceil(matched / PAGE_SIZE));
  const requestedPage = Number.parseInt(searchParams.page ?? '1', 10);
  const page = Math.min(
    totalPages,
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
  );
  const start = (page - 1) * PAGE_SIZE;
  const pageResults = results.slice(start, start + PAGE_SIZE);

  const activeCategory: CategorySummary | undefined = categories.find((item) => item.slug === category);
  const heading = featured
    ? 'Featured companies'
    : activeCategory
      ? activeCategory.label
      : city
        ? `Businesses in ${city}`
        : region
          ? `${region} region`
          : q
            ? `Results for “${q}”`
            : 'The national directory';

  function pageHref(target: number) {
    const search = new URLSearchParams();
    if (q) search.set('q', q);
    if (region) search.set('region', region);
    if (city) search.set('city', city);
    if (category) search.set('category', category);
    if (featured) search.set('filter', 'featured');
    if (view === 'list') search.set('view', 'list');
    if (target > 1) search.set('page', String(target));
    return `/explore${search.toString() ? `?${search.toString()}` : ''}`;
  }

  const pageNumbers: (number | 'gap')[] = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 2) {
      pageNumbers.push(p);
    } else if (pageNumbers[pageNumbers.length - 1] !== 'gap') {
      pageNumbers.push('gap');
    }
  }

  return (
    <div className="pb-10">
      {/* Editorial header */}
      <section className="relative overflow-hidden py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-blue left-[8%] top-0 h-72 w-72 opacity-40" />
          <div className="aurora aurora-solar right-[6%] top-10 h-64 w-64 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/explore" className="chip">
              <Compass className="h-3 w-3 text-[var(--nova-cyan)]" />
              Directory
            </Link>
            <span className="chip chip-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--nova-lime)]" />
              {editorial ? 'Editorial layer' : 'Live records'}
            </span>
            <span className="chip">
              <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
              {regions.filter((item) => item.count > 0).length}/10 regions
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl">
                {activeCategory ? (
                  <>{activeCategory.label.split(' ').slice(0, -1).join(' ')}{' '}<span className="text-aurora">{activeCategory.label.split(' ').slice(-1)[0]}</span></>
                ) : featured ? (
                  <>Featured <span className="text-[var(--nova-solar)]">companies</span></>
                ) : city ? (
                  <>Businesses in <span className="text-aurora">{city}</span></>
                ) : region ? (
                  <><span className="text-[var(--nova-cyan)]">{region}</span> region</>
                ) : q ? (
                  <>Results for <span className="text-[var(--nova-cyan)]">&ldquo;{q}&rdquo;</span></>
                ) : (
                  <>The national <span className="text-aurora">directory</span></>
                )}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)]">
                {activeCategory?.blurb ??
                  'Search the full ERNEXIA index by business name, product, service, city or region. Every profile shows the contact channels that business publishes.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/categories" className="btn btn-ghost text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Browse activities
              </Link>
              <Link href="/explore?filter=featured" className="btn btn-solar text-xs">
                <BadgeCheck className="h-3.5 w-3.5" />
                Featured
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="nova-container">
        <nav
          aria-label="Browse by city"
          className="mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel)]/70 px-3 py-2.5"
        >
          <span className="inline-flex items-center gap-1 pr-1 text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
            <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
            Cities
          </span>
          {cityIndex(directory.businesses)
            .slice(0, 12)
            .map((entry) => (
              <Link
                key={entry.slug}
                href={`/city/${entry.slug}`}
                className={`chip text-[0.6rem] transition-colors ${
                  citySlug === entry.slug
                    ? 'border-[var(--nova-cyan)]/50 bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                    : 'hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]'
                }`}
              >
                {entry.city}
              </Link>
            ))}
        </nav>

        <Suspense fallback={<div className="panel h-36 animate-pulse" />}>
          <ExploreControls
            regions={[...CAMEROON_REGIONS]}
            categories={categories}
            total={directory.businesses.length}
            matched={matched}
          />
        </Suspense>

        {matched === 0 ? (
          <div className="panel mt-6 flex flex-col items-center justify-center p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]">
              <Search className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-[var(--nova-text)]">
              No signal on this frequency
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[var(--nova-muted)]">
              Nothing matched those filters. Try a broader term, another region, or clear the
              filters to see the full directory.
            </p>
            <Link href="/explore" className="btn btn-signal mt-5 text-xs">
              Reset the search
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : view === 'list' ? (
          <div className="mt-6 grid gap-2">
            {pageResults.map((business, index) => (
              <Reveal key={business.slug} delay={Math.min(index * 0.02, 0.3)}>
                <BusinessRow business={business} editorial={editorial} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageResults.map((business, index) => (
              <Reveal key={business.slug} delay={Math.min(index * 0.03, 0.3)} className="h-full">
                <BusinessCard business={business} editorial={editorial} />
              </Reveal>
            ))}
          </div>
        )}

        {matched > 0 ? (
          <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-[0.7rem] font-semibold text-[var(--nova-faint)]">
              Showing {start + 1}–{Math.min(start + PAGE_SIZE, matched)} of {matched}{' '}
              {matched === 1 ? 'company' : 'companies'}
            </p>
            {totalPages > 1 ? (
              <nav className="flex flex-wrap items-center gap-1.5" aria-label="Directory pagination">
                <Link
                  href={pageHref(page - 1)}
                  aria-disabled={page === 1}
                  className={`chip ${page === 1 ? 'pointer-events-none opacity-40' : 'hover:border-[var(--nova-cyan)]'}`}
                >
                  Previous
                </Link>
                {pageNumbers.map((entry, index) =>
                  entry === 'gap' ? (
                    <span
                      key={`gap-${index}`}
                      className="px-1 text-[0.7rem] font-bold text-[var(--nova-faint)]"
                    >
                      …
                    </span>
                  ) : (
                    <Link
                      key={entry}
                      href={pageHref(entry)}
                      aria-current={entry === page ? 'page' : undefined}
                      className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-[0.72rem] font-bold transition-colors ${
                        entry === page
                          ? 'border-[var(--nova-cyan)]/50 bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                          : 'border-[var(--nova-line)] text-[var(--nova-muted)] hover:border-[var(--nova-line-strong)] hover:text-[var(--nova-text)]'
                      }`}
                    >
                      {entry}
                    </Link>
                  ),
                )}
                <Link
                  href={pageHref(page + 1)}
                  aria-disabled={page === totalPages}
                  className={`chip ${page === totalPages ? 'pointer-events-none opacity-40' : 'hover:border-[var(--nova-cyan)]'}`}
                >
                  Next
                </Link>
              </nav>
            ) : null}
          </div>
        ) : null}

        {matched > 0 ? (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5 sm:flex-row">
            <div>
              <p className="font-display text-sm font-semibold text-[var(--nova-text)]">
                Can&apos;t find what you need?
              </p>
              <p className="mt-0.5 text-xs text-[var(--nova-muted)]">
                Every week more Cameroonian businesses join the index.
              </p>
            </div>
            <Link href="/register" className="btn btn-solar text-xs">
              Add your business free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
