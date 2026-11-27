import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/nova/section-heading';
import { CategoryIcon } from '@/components/nova/category-icon';
import { Reveal } from '@/components/nova/reveal';
import { categorySummary, getPublicDirectory } from '@/lib/data/public';
import { categoryImage } from '@/lib/constants/imagery';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Business activities',
  description:
    'Browse the thirty ERNEXIA business activities — cars, electronics, fashion, food, health, solar, agriculture and more — across all ten regions of Cameroon.',
};

const ACCENT_GRADIENT: Record<string, string> = {
  blue: 'linear-gradient(150deg, rgba(42,109,255,0.92), rgba(8,20,54,0.96))',
  cyan: 'linear-gradient(150deg, rgba(28,185,216,0.92), rgba(6,36,58,0.96))',
  solar: 'linear-gradient(150deg, rgba(255,154,31,0.94), rgba(72,26,0,0.96))',
  plasma: 'linear-gradient(150deg, rgba(139,63,240,0.92), rgba(30,12,64,0.96))',
  lime: 'linear-gradient(150deg, rgba(127,191,42,0.92), rgba(22,46,6,0.96))',
  rose: 'linear-gradient(150deg, rgba(224,53,111,0.92), rgba(66,10,32,0.96))',
  emerald: 'linear-gradient(150deg, rgba(16,168,122,0.92), rgba(4,44,32,0.96))',
  indigo: 'linear-gradient(150deg, rgba(79,70,229,0.92), rgba(18,14,60,0.96))',
};

export default async function CategoriesPage() {
  const directory = await getPublicDirectory();
  const categories = categorySummary(directory.businesses);
  const covered = categories.filter((category) => category.count > 0).length;

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-plasma left-[10%] top-0 h-80 w-80 opacity-40" />
          <div className="aurora aurora-cyan right-[4%] top-16 h-72 w-72 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-50" />
        </div>

        <div className="nova-container">
          <span className="eyebrow">
            <Layers className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Activity constellation
          </span>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl">
                Thirty activities, <span className="text-aurora">one national map.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)]">
                Thirty activities structure the directory, each with twenty source-backed
                companies — all {covered} carry listings today. Activities are a discovery aid,
                never an access gate: any business can register under any activity.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/explore" className="btn btn-signal text-xs">
                Open directory
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/register" className="btn btn-ghost text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                List free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="nova-container" aria-label="All business activities">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => {
            const image = categoryImage(category.slug);
            return (
              <Reveal key={category.slug} delay={Math.min(index * 0.03, 0.25)} className="h-full">
                <Link
                  href={`/sector/${category.slug}`}
                  className="group relative flex h-full min-h-[15rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-5 transition-transform duration-300 hover:-translate-y-1"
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
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,15,0.1),rgba(4,6,15,0.82))]" />

                  <div className="relative flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white backdrop-blur">
                      <CategoryIcon icon={category.icon} className="h-5 w-5" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/30 px-2.5 py-1 text-[0.62rem] font-bold text-white/90 backdrop-blur">
                      {category.count} {category.count === 1 ? 'listing' : 'listings'}
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <div className="relative mt-8">
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.22em] text-white/55">
                      {category.short}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold leading-tight text-white">
                      {category.label}
                    </h2>
                    <p className="mt-1.5 max-w-xs text-[0.74rem] leading-snug text-white/75">
                      {category.blurb}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="panel mt-8 flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
            <div>
              <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
                Don&apos;t see the perfect fit?
              </p>
              <p className="mt-1 text-sm text-[var(--nova-muted)]">
                Choose the closest activity and describe your business in your own words. The
                directory is designed to be extended.
              </p>
            </div>
            <Link href="/contact" className="btn btn-ghost shrink-0 text-xs">
              Ask the team
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
