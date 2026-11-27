import Link from 'next/link';
import { ArrowUpRight, Globe2, MapPin, Radar, Signal } from 'lucide-react';
import { SectionHeading } from '@/components/nova/section-heading';
import { BusinessRow } from '@/components/nova/business-card';
import { Reveal } from '@/components/nova/reveal';
import type { RegionSummary } from '@/lib/data/public';

export function RegionRadar({ regions, editorial }: { regions: RegionSummary[]; editorial: boolean }) {
  const max = Math.max(1, ...regions.map((region) => region.count));
  const totals = regions.reduce((sum, region) => sum + region.count, 0);
  const covered = regions.filter((region) => region.count > 0).length;
  const anchor = regions.slice().sort((a, b) => b.count - a.count)[0];
  const topCities = regions
    .flatMap((region) => region.cities.map((city) => ({ ...city, region: region.region })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <section className="relative py-16 sm:py-24" aria-labelledby="regions-heading">
      <div className="nova-container">
        <SectionHeading
          eyebrow="Regional radar"
          title={
            <>
              From the coast to the <span className="text-aurora">far north.</span>
            </>
          }
          description="ERNEXIA is nationwide from day one. There is no waiting list for your city and no activation gate for your region — if you are in Cameroon, you can be found."
          action={{ label: 'Browse by region', href: '/explore' }}
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <div className="panel relative overflow-hidden p-5 sm:p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--nova-cyan)]/10 blur-3xl" />
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                  <Radar className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                  Coverage matrix
                </div>
                <span className="chip chip-cyan">
                  <Globe2 className="h-3 w-3" />
                  {covered}/10 regions
                </span>
              </div>

              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {regions.map((region) => {
                  const width = Math.max(6, Math.round((region.count / max) * 100));
                  return (
                    <Link
                      key={region.region}
                      href={`/explore?region=${encodeURIComponent(region.region)}`}
                      className="group rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 transition-colors hover:border-[var(--nova-line-strong)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-semibold text-[var(--nova-text)]">
                          <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                          {region.region}
                        </span>
                        <span className="text-[0.64rem] font-bold text-[var(--nova-faint)]">
                          {region.count}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--nova-ink)]/70">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--nova-cyan)] via-[var(--nova-blue)] to-[var(--nova-plasma)] transition-all duration-500 group-hover:from-[var(--nova-solar)] group-hover:to-[var(--nova-rose)]"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                      <p className="mt-1.5 truncate text-[0.6rem] text-[var(--nova-faint)]">
                        {region.cities.length > 0
                          ? region.cities
                              .slice(0, 3)
                              .map((city) => city.city)
                              .join(' · ')
                          : 'Open for first listings'}
                      </p>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nova-line)] pt-4 text-[0.66rem] font-semibold text-[var(--nova-faint)]">
                <span className="inline-flex items-center gap-1.5">
                  <Signal className="h-3 w-3 text-[var(--nova-lime)]" />
                  {totals} indexed businesses across the matrix
                </span>
                <span>{editorial ? 'Editorial layer' : 'Live Neon records'}</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full flex-col gap-3">
              <div className="panel flex-1 p-5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                  Strongest signal
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[var(--nova-text)]">
                  {anchor?.region ?? 'Littoral'}
                </p>
                <p className="mt-0.5 text-[0.7rem] text-[var(--nova-muted)]">
                  {anchor?.count ?? 0} businesses ·{' '}
                  {anchor?.cities.slice(0, 3).map((city) => city.city).join(', ') ?? 'Douala'}
                </p>

                <div className="mt-4 space-y-2">
                  {(anchor?.top ?? []).slice(0, 3).map((business) => (
                    <BusinessRow key={business.slug} business={business} editorial={editorial} />
                  ))}
                </div>

                <Link
                  href={`/explore?region=${encodeURIComponent(anchor?.region ?? 'Littoral')}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-[var(--nova-cyan)] transition-colors hover:text-[var(--nova-solar)]"
                >
                  Open {anchor?.region ?? 'Littoral'} directory
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="panel p-5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                  Busiest cities
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {topCities.map((city) => (
                    <Link
                      key={`${city.region}-${city.city}`}
                      href={`/explore?q=${encodeURIComponent(city.city)}`}
                      className="chip transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                    >
                      {city.city}
                      <span className="text-[0.6rem] font-bold text-[var(--nova-faint)]">
                        {city.count}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
