'use client';
import Link from 'next/link';
import { ArrowUpRight, Package, Wrench, MapPin, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Reveal } from '@/components/nova/reveal';
import { CategoryIcon } from '@/components/nova/category-icon';
import { getOfferingImage, categoryImage, getBusinessImage } from '@/lib/constants/imagery';
import { categoryMeta } from '@/lib/constants/categories';
import type { DirectoryBusiness } from '@/lib/db/directory';
import type { CategorySummary } from '@/lib/data/public';

// Pick the 6 most populated categories, show 3 businesses each with offerings
export function IndustrySpotlight({
  businesses,
  categories,
}: {
  businesses: DirectoryBusiness[];
  categories: CategorySummary[];
}) {
  // Top 6 categories by company count
  const topCats = categories.filter(c => c.count > 0).slice(0, 6);

  return (
    <section className="relative py-20 sm:py-28" aria-labelledby="industry-heading">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora aurora-solar right-[5%] top-20 h-96 w-96 opacity-20" />
        <div className="aurora aurora-plasma left-[2%] bottom-20 h-72 w-72 opacity-15" />
        <div className="data-grid absolute inset-0 opacity-30" />
      </div>

      <div className="nova-container">
        {/* Heading */}
        <Reveal>
          <span className="eyebrow">
            <Star className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Industry spotlight
          </span>
          <h2 id="industry-heading" className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)] sm:text-5xl">
            Real businesses. <span className="text-aurora">Real products.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)]">
            Explore Cameroon's most active business categories. Every listing is source-verified — click any profile to connect directly on WhatsApp or by phone.
          </p>
        </Reveal>

        {/* Category rows */}
        <div className="mt-12 space-y-16">
          {topCats.map((cat, catIdx) => {
            const catBusinesses = businesses
              .filter(b => b.categorySlug === cat.slug)
              .slice(0, 3);
            const meta = categoryMeta(cat.slug);
            const catImg = categoryImage(cat.slug);

            return (
              <Reveal key={cat.slug} delay={catIdx * 0.05}>
                {/* Category header */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel)] text-[var(--nova-cyan)]">
                      <CategoryIcon icon={meta.icon} className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--nova-text)]">{cat.label}</h3>
                      <p className="text-xs text-[var(--nova-faint)]">{cat.count} companies listed</p>
                    </div>
                  </div>
                  <Link
                    href={`/explore?category=${cat.slug}`}
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-3 py-1.5 text-xs font-semibold text-[var(--nova-text)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                  >
                    View all {cat.count}
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>

                {/* Business cards row */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {catBusinesses.map((biz, bizIdx) => {
                    const products = biz.offerings.filter(o => o.kind === 'product');
                    const services = biz.offerings.filter(o => o.kind === 'service');
                    const firstProduct = products[0];
                    const firstService = services[0];
                    const prodImg = getOfferingImage(biz.categorySlug, 'product');
                    const servImg = getOfferingImage(biz.categorySlug, 'service');
                    const bizImg = getBusinessImage(biz.slug, biz.categorySlug);

                    return (
                      <motion.div
                        key={biz.slug}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: bizIdx * 0.08 }}
                      >
                        <Link
                          href={`/business/${biz.slug}`}
                          className="card-shine group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--nova-line-strong)] hover:shadow-lift"
                        >
                          {/* Cover image */}
                          <div className="relative h-32 overflow-hidden">
                            {bizImg ? (
                              <div
                                className="absolute inset-0 scale-105 bg-cover bg-center opacity-90 transition-transform duration-700 group-hover:scale-110"
                                style={{ backgroundImage: `url(${bizImg})` }}
                              />
                            ) : null}
                            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(4,6,15,0.85)] to-[rgba(4,6,15,0.1)]" />
                            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                              <div>
                                <p className="text-[0.78rem] font-semibold text-white/90 line-clamp-1">{biz.name}</p>
                                <p className="mt-0.5 inline-flex items-center gap-1 text-[0.6rem] text-white/60">
                                  <MapPin className="h-2.5 w-2.5" />
                                  {biz.city}, {biz.region}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </div>
                          </div>

                          {/* Offerings preview */}
                          <div className="flex flex-1 flex-col gap-2 p-3">
                            {firstProduct && (
                              <div className="flex items-start gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/30 p-2 overflow-hidden">
                                <div
                                  className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cover bg-center"
                                  style={{ backgroundImage: `url(${prodImg})` }}
                                >
                                  <div className="absolute inset-0 bg-black/30" />
                                  <Package className="absolute inset-0 m-auto h-4 w-4 text-[var(--nova-cyan)]" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-[0.68rem] font-semibold text-[var(--nova-text)]">{firstProduct.name}</p>
                                  <p className="mt-0.5 line-clamp-1 text-[0.6rem] text-[var(--nova-faint)]">{firstProduct.description}</p>
                                </div>
                              </div>
                            )}
                            {firstService && (
                              <div className="flex items-start gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/30 p-2 overflow-hidden">
                                <div
                                  className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cover bg-center"
                                  style={{ backgroundImage: `url(${servImg})` }}
                                >
                                  <div className="absolute inset-0 bg-black/30" />
                                  <Wrench className="absolute inset-0 m-auto h-4 w-4 text-[var(--nova-solar)]" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-[0.68rem] font-semibold text-[var(--nova-text)]">{firstService.name}</p>
                                  <p className="mt-0.5 line-clamp-1 text-[0.6rem] text-[var(--nova-faint)]">{firstService.description}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* CTA */}
        <Reveal delay={0.1}>
          <div className="mt-16 flex flex-col items-center gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-8 text-center">
            <h3 className="font-display text-2xl font-semibold text-[var(--nova-text)]">
              30 activities. 600 companies. <span className="text-aurora">All of Cameroon.</span>
            </h3>
            <p className="max-w-lg text-sm text-[var(--nova-muted)]">
              Every business activity from cars to veterinary care — with 20 real, source-backed companies per category across all 10 regions.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/explore" className="btn btn-solar text-sm">
                Browse all 600 companies
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="btn btn-ghost text-sm">
                See all 30 activities
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
