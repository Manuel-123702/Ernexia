import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Crown,
  Layers,
  MapPin,
  Newspaper,
  Package,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SectionHeading } from '@/components/nova/section-heading';
import { BusinessCard } from '@/components/nova/business-card';
import { CategoryIcon } from '@/components/nova/category-icon';
import { Reveal } from '@/components/nova/reveal';
import { categoryImage } from '@/lib/constants/imagery';
import type { DirectoryBusiness } from '@/lib/db/directory';
import type { CategorySummary } from '@/lib/data/public';

const ACCENT_GRADIENT: Record<string, string> = {
  blue: 'linear-gradient(140deg, rgba(42,109,255,0.92), rgba(11,42,92,0.96))',
  cyan: 'linear-gradient(140deg, rgba(28,185,216,0.92), rgba(10,62,99,0.96))',
  solar: 'linear-gradient(140deg, rgba(255,154,31,0.94), rgba(122,46,0,0.97))',
  plasma: 'linear-gradient(140deg, rgba(139,63,240,0.92), rgba(42,18,87,0.96))',
  lime: 'linear-gradient(140deg, rgba(127,191,42,0.92), rgba(28,58,8,0.96))',
  rose: 'linear-gradient(140deg, rgba(224,53,111,0.92), rgba(90,15,44,0.96))',
  emerald: 'linear-gradient(140deg, rgba(16,168,122,0.92), rgba(5,59,43,0.96))',
  indigo: 'linear-gradient(140deg, rgba(79,70,229,0.92), rgba(23,18,77,0.96))',
};

const ACCENT_TEXT: Record<string, string> = {
  blue: '#BFD4FF',
  cyan: '#B9F4FF',
  solar: '#FFE0B4',
  plasma: '#E5D0FF',
  lime: '#E4FFC5',
  rose: '#FFCFDD',
  emerald: '#C6FFEA',
  indigo: '#D6D4FF',
};

export function ActivityShowcase({
  categories,
  businesses,
  editorial,
}: {
  categories: CategorySummary[];
  businesses: DirectoryBusiness[];
  editorial: boolean;
}) {
  const lead = categories.slice(0, 6);
  const rest = categories.slice(6);

  // Curate spotlight businesses across distinct activities
  const featured = businesses.filter((business) => business.isFeatured);
  const seen = new Set<string>();
  const spotlight: DirectoryBusiness[] = [];
  for (const business of [...featured, ...businesses]) {
    if (spotlight.length >= 8) break;
    if (seen.has(business.categorySlug)) continue;
    seen.add(business.categorySlug);
    spotlight.push(business);
  }

  return (
    <section id="activities" className="relative py-16 sm:py-24" aria-labelledby="activities-heading">
      <div className="nova-container">
        <SectionHeading
          eyebrow="Thirty activities · six hundred companies"
          title={
            <>
              Every way Cameroon <span className="text-aurora">does business.</span>
            </>
          }
          description="Selling cars, machines, electronics, dresses, building materials, healthcare, food, solar, and services — thirty real business activities, each mapped to twenty source-backed companies in cities across all ten regions."
          action={{ label: 'Browse all 30 activities', href: '/categories' }}
        />

        {/* Lead activities — image-led tiles */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lead.map((category, index) => {
            const image = categoryImage(category.slug);
            return (
              <Reveal key={category.slug} delay={index * 0.04} className="h-full">
                <Link
                  href={`/explore?category=${category.slug}`}
                  className="group relative flex h-full min-h-[11rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-5 transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    backgroundImage: ACCENT_GRADIENT[category.accent] ?? ACCENT_GRADIENT.blue,
                  }}
                >
                  {image ? (
                    <span
                      className="absolute inset-0 scale-105 bg-cover bg-center opacity-85 transition-transform duration-700 group-hover:scale-110"
                      style={{ backgroundImage: `url(${image})` }}
                      aria-hidden
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,15,0.15),rgba(4,6,15,0.85))]" />

                  <div className="relative flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white backdrop-blur">
                      <CategoryIcon icon={category.icon} className="h-5 w-5" />
                    </span>
                    <span className="flex items-center gap-1 rounded-full border border-white/25 bg-black/30 px-2.5 py-1 text-[0.62rem] font-bold text-white/90 backdrop-blur">
                      {category.count} companies
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <div className="relative mt-6">
                    <h3 className="font-display text-xl font-semibold leading-tight text-white">
                      {category.label}
                    </h3>
                    <p className="mt-1 line-clamp-2 max-w-xs text-[0.74rem] leading-snug text-white/75">
                      {category.blurb}
                    </p>
                    <p
                      className="mt-2 text-[0.6rem] font-bold uppercase tracking-[0.2em]"
                      style={{ color: ACCENT_TEXT[category.accent] ?? ACCENT_TEXT.blue }}
                    >
                      20 verified companies · Goods &amp; Services
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        {/* Remaining activities — compact signal tiles */}
        <Reveal delay={0.1}>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            {rest.map((category) => {
              const image = categoryImage(category.slug);
              return (
                <Link
                  key={category.slug}
                  href={`/explore?category=${category.slug}`}
                  className="group flex items-center gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2.5 transition-colors hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]"
                >
                  <span
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--nova-ink)]/70 text-[var(--nova-cyan)]"
                    style={
                      image
                        ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                        : undefined
                    }
                  >
                    <span className="absolute inset-0 bg-[var(--nova-ink)]/45" aria-hidden />
                    <CategoryIcon icon={category.icon} className="relative h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.76rem] font-semibold text-[var(--nova-text)]">
                      {category.label}
                    </span>
                    <span className="block text-[0.62rem] text-[var(--nova-faint)]">
                      20 listed companies
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--nova-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </div>
        </Reveal>

        {/* Featured companies with their published catalogue examples */}
        <div className="mt-14 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
              Real Cameroonian Companies
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
              20 companies per activity with products, services &amp; direct contacts.
            </h3>
          </div>
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--nova-text)] transition-colors hover:text-[var(--nova-cyan)]"
          >
            Explore all 600 companies
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-line-strong)] transition-transform group-hover:translate-x-1">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {spotlight.map((business, index) => (
            <Reveal key={business.slug} delay={index * 0.04} className="h-full">
              <BusinessCard business={business} editorial={editorial} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-6 grid gap-3 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">30 activities × 20</p>
                <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">
                  Six hundred companies, balanced across the country.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]">
                <Newspaper className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">Sourced &amp; dated</p>
                <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">
                  OpenStreetMap links or verified websites, with a review date.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-plasma)]/15 text-[var(--nova-plasma)]">
                <Package className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">Products &amp; services</p>
                <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">
                  Activity-level catalogue examples with authentic photography.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-lime)]/15 text-[var(--nova-lime)]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">Seller-claimable</p>
                <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">
                  Claim a profile to publish live stock, services and contact details.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-[0.7rem] font-semibold text-[var(--nova-faint)]">
            <Crown className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Directory reviewed November 2026 · Sources: OpenStreetMap contributors and verified company websites
          </p>
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--nova-text)] transition-colors hover:text-[var(--nova-cyan)]"
          >
            Explore all 600 companies
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-line-strong)] transition-transform group-hover:translate-x-1">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
