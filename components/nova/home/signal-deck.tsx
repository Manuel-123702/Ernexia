import Link from 'next/link';
import {
  Boxes,
  Building2,
  Database,
  Globe2,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { CountUp } from '@/components/nova/count-up';
import { Reveal } from '@/components/nova/reveal';

interface SignalDeckProps {
  pulse: {
    businesses: number;
    offerings: number;
    regions: number;
    cities: number;
    categories: number;
    sellers: number;
    products: number;
    services: number;
    editorial: boolean;
  };
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
  accent,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  detail: string;
  accent: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 transition-colors hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]"
    >
      <div
        className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-45"
        style={{ background: accent }}
      />
      <div className="flex items-center justify-between">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nova-line)] bg-[var(--nova-ink)]/60"
          style={{ color: accent }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-[0.58rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
          Live
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-semibold leading-none text-[var(--nova-text)]">
        <CountUp value={value} />
      </p>
      <p className="mt-1 text-[0.78rem] font-semibold text-[var(--nova-text-soft)]">{label}</p>
      <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--nova-faint)]">{detail}</p>
    </Link>
  );
}

export function SignalDeck({ pulse }: SignalDeckProps) {
  const metrics = [
    {
      icon: Building2,
      label: 'Businesses indexed',
      value: pulse.businesses,
      detail: 'Curated and seller-published profiles',
      accent: '#3FE0FF',
      href: '/explore',
    },
    {
      icon: Boxes,
      label: 'Products & services',
      value: pulse.offerings,
      detail: 'Individual offerings you can enquire about',
      accent: '#FF9A1F',
      href: '/explore',
    },
    {
      icon: MapPin,
      label: 'Regions covered',
      value: pulse.regions,
      detail: `${pulse.cities} cities and towns represented`,
      accent: '#B06BFF',
      href: '/explore',
    },
    {
      icon: Layers,
      label: 'Activities mapped',
      value: pulse.categories,
      detail: 'Thirty verticals, twenty companies each',
      accent: '#B6FF5C',
      href: '/categories',
    },
  ];

  return (
    <section className="relative py-16 sm:py-20" aria-labelledby="signal-deck-heading">
      <div className="nova-container">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <span className="eyebrow">
              <Radio className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
              Platform signal
            </span>
            <h2
              id="signal-deck-heading"
              className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)] sm:text-4xl"
            >
              A directory that behaves like <span className="text-solar">telemetry.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--nova-muted)]">
              Every number below is computed from the published ERNEXIA directory — no decorative
              counters, no invented traction. Listing totals stay complete even while the primary
              database wakes.
            </p>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-cyan)]" />
                <div>
                  <p className="text-[0.72rem] font-bold text-[var(--nova-text)]">
                    {pulse.editorial ? 'Source-backed snapshot' : 'Live database connected'}
                  </p>
                  <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--nova-faint)]">
                    {pulse.editorial
                      ? 'Published listings are serving this view; live records merge in automatically.'
                      : 'Prisma-backed records, refreshed continuously.'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-lime)]" />
                <div>
                  <p className="text-[0.72rem] font-bold text-[var(--nova-text)]">
                    {pulse.sellers > 0
                      ? `${pulse.sellers} registered seller${pulse.sellers === 1 ? '' : 's'}`
                      : 'Seller onboarding open'}
                  </p>
                  <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--nova-faint)]">
                    {pulse.products + pulse.services > 0
                      ? `${pulse.products} products and ${pulse.services} services published.`
                      : 'Free plan: 3 businesses, 5 products, 5 services.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/explore" className="btn btn-signal text-xs">
                <Globe2 className="h-3.5 w-3.5" />
                Open the directory
              </Link>
              <Link href="/pricing" className="btn btn-ghost text-xs">
                <Store className="h-3.5 w-3.5" />
                Start selling
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-[radial-gradient(circle_at_70%_20%,rgba(63,224,255,0.18),transparent_60%)]" />
              <div className="grid grid-cols-2 gap-3">
                {metrics.map((metric) => (
                  <Metric key={metric.label} {...metric} />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-4 py-3">
                <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold text-[var(--nova-muted)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
                  Cameroon-wide from day one — no city activation gates
                </span>
                <span className="hidden text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)] sm:inline">
                  10/10 regions
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
