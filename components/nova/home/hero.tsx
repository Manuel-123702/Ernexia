import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Compass,
  Globe2,
  MapPin,
  MessageCircle,
  Radio,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { HeroSearch } from '@/components/nova/home/hero-search';
import { Marquee } from '@/components/nova/marquee';
import { Atmosphere } from '@/components/nova/atmosphere';
import { categoryMeta } from '@/lib/constants/categories';
import { formatNumber } from '@/lib/format';
import { HERO_IMAGES, categoryImage } from '@/lib/constants/imagery';
import { getServerLocale } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';
import type { DirectoryBusiness } from '@/lib/db/directory';
import type { CategorySummary } from '@/lib/data/public';

interface HeroProps {
  businesses: DirectoryBusiness[];
  categories: CategorySummary[];
  regions: string[];
  pulse: {
    businesses: number;
    offerings: number;
    regions: number;
    cities: number;
    editorial: boolean;
  };
}

export function Hero({ businesses, categories, regions, pulse }: HeroProps) {
  const locale = getServerLocale();
  const featuredBusinesses = businesses.filter((business) => business.isFeatured);
  const suggestions = [
    ...featuredBusinesses.slice(0, 6).map((business) => ({
      label: business.name,
      value: business.slug,
      type: 'business',
    })),
    ...businesses
      .filter((business) => !business.isFeatured)
      .slice(0, 6)
      .map((business) => ({
        label: business.name,
        value: business.slug,
        type: 'business',
      })),
    ...categories
      .filter((category) => category.count > 0)
      .slice(0, 6)
      .map((category) => ({
        label: category.label,
        value: category.slug,
        type: 'category',
      })),
    ...regions.slice(0, 6).map((region) => ({
      label: region,
      value: region,
      type: 'region',
    })),
  ];

  const featured = featuredBusinesses[0] ?? businesses[0];
  const featuredImage = featured ? categoryImage(featured.categorySlug) : null;
  const secondary = businesses.filter((business) => business.slug !== featured?.slug).slice(0, 2);

  return (
    <section className="relative overflow-hidden pb-10 pt-6 sm:pt-10">
      <Atmosphere variant="hero" />

      <div className="nova-container relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* ── Copy column ────────────────────────────────────────────── */}
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-[var(--nova-lime)]" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--nova-lime)]" />
                </span>
                {t(locale, 'hero.liveRegions')}
              </span>
              <span className="chip">
                <Radio className="h-3 w-3 text-[var(--nova-cyan)]" />
                {pulse.editorial ? t(locale, 'hero.curatedSignal') : t(locale, 'hero.liveDirectory')}
              </span>
            </div>

            <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.04em] text-[var(--nova-text)] sm:text-6xl lg:text-[4.25rem]">
              {t(locale, 'hero.title1')}
              <br />
              {t(locale, 'hero.title2')}
              <br />
              <span className="text-aurora">{t(locale, 'hero.title3')}</span>
            </h1>

            <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-[var(--nova-muted)] sm:text-lg">
              {t(locale, 'hero.subtitle', { count: formatNumber(pulse.businesses) })}
            </p>

            <HeroSearch regions={regions} suggestions={suggestions} />

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.78rem] font-semibold text-[var(--nova-muted)]">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-[var(--nova-lime)]" />
                {t(locale, 'hero.curated')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[var(--nova-cyan)]" />
                {t(locale, 'hero.worldwide')}
              </span>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-[var(--nova-solar)] transition-colors hover:text-[var(--nova-rose)]"
              >
                {t(locale, 'hero.listCta')}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* ── Signal console ─────────────────────────────────────────── */}
          <div className="relative lg:pl-4">
            <div className="absolute -right-10 -top-8 hidden h-40 w-40 rounded-full bg-[var(--nova-solar)]/20 blur-3xl lg:block" />

            <div className="relative">
              {/* Main featured panel */}
              <div className="holo-frame shadow-[0_50px_120px_-50px_rgba(42,109,255,0.9)]">
                <div className="overflow-hidden bg-[var(--nova-panel-solid)]">
                  <div
                    className="relative h-52 overflow-hidden sm:h-60"
                    style={{
                      backgroundImage:
                        'linear-gradient(135deg, #060A1A, #0B2A5C 55%, #7A2E00)',
                    }}
                  >
                    {featuredImage ? (
                      <div
                        className="absolute inset-0 scale-105 bg-cover bg-center"
                        style={{ backgroundImage: `url(${featuredImage})` }}
                        aria-hidden
                      />
                    ) : (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${HERO_IMAGES.skyline})` }}
                        aria-hidden
                      />
                    )}
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(6,10,26,0.55),rgba(42,109,255,0.32)_55%,rgba(255,154,31,0.35))]" />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,15,0.15),rgba(4,6,15,0.88))]" />

                    <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur">
                      <TrendingUp className="h-3 w-3 text-[#FFD08A]" />
                      {t(locale, 'hero.signalOfDay')}
                    </div>

                    {featured ? (
                      <Link
                        href={`/business/${featured.slug}`}
                        className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-white backdrop-blur transition-colors hover:bg-white/20"
                      >
                        {t(locale, 'hero.openProfile')}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ) : null}

                    <div className="absolute inset-x-5 bottom-4">
                      <p className="font-display text-[0.66rem] font-bold uppercase tracking-[0.24em] text-white/60">
                        {t(locale, 'hero.featuredBusiness')}
                      </p>
                      <p className="mt-1 font-display text-2xl font-semibold leading-tight text-white">
                        {featured?.name ?? t(locale, 'hero.fallbackBusiness')}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[0.7rem] font-semibold text-white/85">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#FFD08A]" />
                          {featured?.city ?? 'Douala'}
                        </span>
                        <span className="text-white/35">/</span>
                        <span>
                          {featured ? categoryMeta(featured.categorySlug).short : 'Discovery'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[var(--nova-line)] border-t border-[var(--nova-line)]">
                    {[
                      { label: t(locale, 'hero.businesses'), value: pulse.businesses },
                      { label: t(locale, 'hero.offerings'), value: pulse.offerings },
                      { label: t(locale, 'hero.cities'), value: pulse.cities },
                    ].map((stat) => (
                      <div key={stat.label} className="px-4 py-3.5">
                        <p className="font-display text-xl font-semibold text-[var(--nova-text)]">
                          {formatNumber(stat.value)}
                        </p>
                        <p className="mt-0.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating contact panel */}
              <div className="panel absolute -bottom-8 -left-3 hidden w-56 p-3.5 sm:block lg:-left-10">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#1fbe5b]">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[0.72rem] font-bold text-[var(--nova-text)]">
                      {t(locale, 'hero.directContact')}
                    </p>
                    <p className="text-[0.62rem] text-[var(--nova-muted)]">
                      {t(locale, 'hero.contactChannels')}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {secondary.map((business) => (
                    <Link
                      key={business.slug}
                      href={`/business/${business.slug}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--nova-panel-2)] px-2 py-1.5 text-[0.66rem] font-semibold text-[var(--nova-text-soft)] transition-colors hover:text-[var(--nova-cyan)]"
                    >
                      <span className="truncate">{business.name}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Floating category orbit chip */}
              <Link
                href="/categories"
                className="panel absolute -right-3 top-10 hidden items-center gap-3 p-3 text-left sm:flex lg:-right-8"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--nova-plasma)] to-[var(--nova-blue)] text-white">
                  <Compass className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-lg font-semibold leading-none text-[var(--nova-text)]">
                    {categories.filter((category) => category.count > 0).length}
                  </span>
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                    {t(locale, 'hero.activitiesLive')}
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-16 border-y border-[var(--nova-line)] bg-[var(--nova-ink)]/40 py-4">
        <Marquee
          items={[
            'Douala',
            'Yaoundé',
            'Bafoussam',
            'Bamenda',
            'Buea',
            'Limbe',
            'Garoua',
            'Maroua',
            'Ngaoundéré',
            'Bertoua',
            'Kribi',
            'Ebolowa',
            'Dschang',
            'Kumbo',
            'Edéa',
            'Foumban',
          ]}
        />
      </div>
    </section>
  );
}
