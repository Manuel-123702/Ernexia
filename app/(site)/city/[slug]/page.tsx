import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Compass, Layers, MapPin, Sparkles } from 'lucide-react';
import { BusinessCard } from '@/components/nova/business-card';
import { SectionHeading } from '@/components/nova/section-heading';
import { Reveal } from '@/components/nova/reveal';
import { getPublicDirectory } from '@/lib/data/public';
import { cityIndex, cityLanding } from '@/lib/data/landing';

export const dynamic = 'force-dynamic';

const VISIBLE = 24;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { businesses } = await getPublicDirectory();
  const landing = cityLanding(businesses, params.slug);
  if (!landing) return { title: 'City not found' };

  return {
    title: `Businesses in ${landing.city}`,
    description: `${landing.businesses.length} Cameroonian businesses listed in ${landing.city}, ${landing.region}. Browse by sector and contact them directly.`,
    alternates: { canonical: `/city/${landing.slug}` },
    openGraph: {
      title: `Businesses in ${landing.city} · ERNEXIA`,
      description: `Find ${landing.businesses.length} businesses across ${landing.sectors.length} sectors in ${landing.city}.`,
      type: 'website',
    },
  };
}

export default async function CityPage({ params }: { params: { slug: string } }) {
  const { businesses, source } = await getPublicDirectory();
  const landing = cityLanding(businesses, params.slug);
  if (!landing) notFound();

  const editorial = source === 'editorial';
  const shown = landing.businesses.slice(0, VISIBLE);
  const remaining = landing.businesses.length - shown.length;
  const otherCities = cityIndex(businesses).filter((entry) => entry.slug !== landing.slug).slice(0, 10);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Businesses in ${landing.city}`,
    description: `Directory of businesses in ${landing.city}, ${landing.region}, Cameroon.`,
    about: { '@type': 'City', name: landing.city, addressCountry: 'CM' },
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
          <div className="aurora aurora-cyan left-[6%] top-0 h-72 w-72 opacity-35" />
          <div className="aurora aurora-solar right-[8%] top-10 h-64 w-64 opacity-25" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/explore" className="chip">
              <Compass className="h-3 w-3 text-[var(--nova-cyan)]" />
              Directory
            </Link>
            <Link href={`/explore?region=${encodeURIComponent(landing.region)}`} className="chip">
              <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
              {landing.region} region
            </Link>
            <span className="chip chip-lime">
              <Sparkles className="h-3 w-3" />
              {editorial ? 'Editorial layer' : 'Live records'}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.04] text-[var(--nova-text)] sm:text-5xl">
            Businesses in <span className="text-aurora">{landing.city}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--nova-muted)]">
            {landing.businesses.length} {landing.businesses.length === 1 ? 'company' : 'companies'}{' '}
            across {landing.sectors.length} {landing.sectors.length === 1 ? 'sector' : 'sectors'} in{' '}
            {landing.city}, {landing.region} Region. Contact details come from each business&apos;s
            published record.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link href={`/explore?city=${encodeURIComponent(landing.city)}`} className="btn btn-solar text-xs">
              <Layers className="h-3.5 w-3.5" />
              See all {landing.businesses.length}
            </Link>
            <Link href="/categories" className="btn btn-ghost text-xs">
              Browse sectors
            </Link>
          </div>
        </div>
      </section>

      <div className="nova-container">
        <div className="panel p-4">
          <p className="text-[0.56rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Sectors with businesses in {landing.city}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {landing.sectors.map((sector) => (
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
              {remaining} more {remaining === 1 ? 'business' : 'businesses'} in {landing.city}.
            </p>
            <Link href={`/explore?city=${encodeURIComponent(landing.city)}`} className="btn btn-signal text-xs">
              Continue in the directory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}

        {otherCities.length > 0 ? (
          <section className="mt-12">
            <SectionHeading
              eyebrow="Elsewhere in Cameroon"
              title={<>Other cities in the index</>}
              action={{ label: 'All cities', href: '/explore' }}
            />
            <div className="mt-5 flex flex-wrap gap-2">
              {otherCities.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/city/${entry.slug}`}
                  className="chip transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                >
                  <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                  {entry.city}
                  <span className="ml-1 text-[0.58rem] font-bold text-[var(--nova-faint)]">
                    {entry.count}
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
