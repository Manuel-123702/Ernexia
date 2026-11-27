import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Compass, MapPin, Sparkles } from 'lucide-react';
import { BusinessCard } from '@/components/nova/business-card';
import { CategoryIcon } from '@/components/nova/category-icon';
import { SectionHeading } from '@/components/nova/section-heading';
import { Reveal } from '@/components/nova/reveal';
import { getPublicDirectory } from '@/lib/data/public';
import { sectorLanding } from '@/lib/data/landing';

export const dynamic = 'force-dynamic';

const VISIBLE = 24;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { businesses } = await getPublicDirectory();
  const landing = sectorLanding(businesses, params.slug);
  if (!landing) return { title: 'Sector not found' };

  return {
    title: `${landing.label} in Cameroon`,
    description: `${landing.businesses.length} ${landing.label.toLowerCase()} businesses across Cameroon. ${landing.blurb}`,
    alternates: { canonical: `/sector/${landing.slug}` },
    openGraph: {
      title: `${landing.label} in Cameroon · ERNEXIA`,
      description: landing.blurb,
      type: 'website',
    },
  };
}

export default async function SectorPage({ params }: { params: { slug: string } }) {
  const { businesses, source } = await getPublicDirectory();
  const landing = sectorLanding(businesses, params.slug);
  if (!landing) notFound();

  const editorial = source === 'editorial';
  const shown = landing.businesses.slice(0, VISIBLE);
  const remaining = landing.businesses.length - shown.length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${landing.label} in Cameroon`,
    description: landing.blurb,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: landing.businesses.length,
      itemListElement: shown.map((business, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: business.name,
        url: `/business/${business.slug}`,
      })),
    },
  };

  return (
    <div className="pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-plasma left-[6%] top-0 h-72 w-72 opacity-30" />
          <div className="aurora aurora-cyan right-[10%] top-8 h-64 w-64 opacity-25" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/categories" className="chip">
              <Compass className="h-3 w-3 text-[var(--nova-cyan)]" />
              Sectors
            </Link>
            <span className="chip">
              <CategoryIcon icon={landing.icon} className="h-3 w-3 text-[var(--nova-solar)]" />
              {landing.short}
            </span>
            <span className="chip chip-lime">
              <Sparkles className="h-3 w-3" />
              {editorial ? 'Editorial layer' : 'Live records'}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.04] text-[var(--nova-text)] sm:text-5xl">
            {landing.label} <span className="text-aurora">in Cameroon</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--nova-muted)]">
            {landing.blurb}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link href={`/explore?category=${landing.slug}`} className="btn btn-solar text-xs">
              See all {landing.businesses.length}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/explore" className="btn btn-ghost text-xs">
              National directory
            </Link>
          </div>
        </div>
      </section>

      <div className="nova-container">
        <div className="panel p-4">
          <p className="text-[0.56rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Cities offering {landing.short.toLowerCase()}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {landing.cities.slice(0, 18).map((city) => (
              <Link
                key={city.slug}
                href={`/city/${city.slug}`}
                className="chip transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
              >
                <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                {city.city}
                <span className="ml-1 text-[0.58rem] font-bold text-[var(--nova-faint)]">
                  {city.count}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((business, index) => (
            <Reveal key={business.slug} delay={Math.min(index * 0.03, 0.3)} className="h-full">
              <BusinessCard business={business} editorial={editorial} />
            </Reveal>
          ))}
        </div>

        {remaining > 0 ? (
          <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5 sm:flex-row">
            <p className="text-[0.74rem] text-[var(--nova-muted)]">
              {remaining} more {remaining === 1 ? 'business' : 'businesses'} in this sector.
            </p>
            <Link href={`/explore?category=${landing.slug}`} className="btn btn-signal text-xs">
              Continue in the directory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}

        {landing.relatedSectors.length > 0 ? (
          <section className="mt-12">
            <SectionHeading
              eyebrow="Related sectors"
              title={<>Keep exploring the index</>}
              action={{ label: 'All sectors', href: '/categories' }}
            />
            <div className="mt-5 flex flex-wrap gap-2">
              {landing.relatedSectors.map((sector) => (
                <Link
                  key={sector.slug}
                  href={`/sector/${sector.slug}`}
                  className="chip transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                >
                  {sector.short}
                  <span className="ml-1 text-[0.58rem] font-bold text-[var(--nova-faint)]">
                    {sector.count}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
