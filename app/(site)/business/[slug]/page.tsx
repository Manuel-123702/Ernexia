import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { BusinessCard } from '@/components/nova/business-card';
import { Monogram } from '@/components/nova/monogram';
import { ShareButton } from '@/components/nova/business/share-button';
import { SaveButton } from '@/components/nova/save-button';
import { PhoneLink, WebsiteLink, WhatsAppLink } from '@/components/nova/tracked-contact';
import { SectionHeading } from '@/components/nova/section-heading';
import { CategoryIcon } from '@/components/nova/category-icon';
import { getPublicBusiness, getPublicDirectory } from '@/lib/data/public';
import { categoryMeta } from '@/lib/constants/categories';
import { formatDate, formatXAF } from '@/lib/format';
import { categoryImage, getOfferingImage } from '@/lib/constants/imagery';
import { placeSlug } from '@/lib/data/landing';
import { clientIpFrom, hashIp, recordBusinessEvent } from '@/lib/analytics';
import type { DirectoryBusiness } from '@/lib/db/directory';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { business } = await getPublicBusiness(params.slug);
  if (!business) return { title: 'Business not found' };
  return {
    title: business.name,
    description: business.description.slice(0, 180),
    openGraph: {
      title: `${business.name} · ERNEXIA`,
      description: business.description.slice(0, 180),
      type: 'profile',
    },
  };
}

function OfferingCard({
  offering,
  business,
}: {
  offering: DirectoryBusiness['offerings'][number];
  business: DirectoryBusiness;
}) {
  const isProduct = offering.kind === 'product';
  const image = getOfferingImage(business.categorySlug, offering.kind);

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] transition-colors hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]">
      <div className="relative h-24 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: isProduct
              ? 'linear-gradient(135deg, rgba(28,185,216,0.9), rgba(10,62,99,0.95))'
              : 'linear-gradient(135deg, rgba(255,154,31,0.9), rgba(122,46,0,0.95))',
          }}
        />
        {image ? (
          <span
            className="absolute inset-0 scale-105 bg-cover bg-center opacity-85 transition-transform duration-700 group-hover:scale-110"
            style={{ backgroundImage: `url(${image})` }}
            aria-hidden
          />
        ) : null}
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,15,0.05),rgba(4,6,15,0.8))]" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-black/35 text-white backdrop-blur`}
          >
            {isProduct ? <Package className="h-4 w-4" /> : <Wrench className="h-4 w-4" />}
          </span>
          <span className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-white/80">
            {offering.kind}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-[0.95rem] font-semibold leading-snug text-[var(--nova-text)]">
          {offering.name}
        </p>
        <p className="mt-1.5 flex-1 text-[0.76rem] leading-relaxed text-[var(--nova-muted)]">
          {offering.description}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--nova-line)] pt-3">
          <span className="text-[0.72rem] font-semibold text-[var(--nova-text-soft)]">
            {offering.price === null || offering.price === undefined
              ? 'Price on request'
              : formatXAF(offering.price)}
          </span>
          {business.whatsappNumber ? (
            <WhatsAppLink
              slug={business.slug}
              phone={business.whatsappNumber}
              businessName={business.name}
              offeringName={offering.name}
              kind={offering.kind}
              listingType={isProduct ? 'PRODUCT' : 'SERVICE'}
              listingId={offering.id}
              className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[#1fbe5b] transition-colors hover:text-[#168f45]"
            >
              <MessageCircle className="h-3 w-3" />
              Enquire
            </WhatsAppLink>
          ) : business.website ? (
            <WebsiteLink
              slug={business.slug}
              href={business.website}
              listingType={isProduct ? 'PRODUCT' : 'SERVICE'}
              listingId={offering.id}
              className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-cyan)]"
            >
              <Globe2 className="h-3 w-3" />
              Website
            </WebsiteLink>
          ) : business.phone ? (
            <PhoneLink
              slug={business.slug}
              phone={business.phone}
              listingType={isProduct ? 'PRODUCT' : 'SERVICE'}
              listingId={offering.id}
              className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-solar)]"
            >
              <Phone className="h-3 w-3" />
              Call
            </PhoneLink>
          ) : (
            <Link
              href="#claim"
              className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-lime)]"
            >
              <ShieldCheck className="h-3 w-3" />
              Claim
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function BusinessProfilePage({ params }: { params: { slug: string } }) {
  const [{ business, source }, directory] = await Promise.all([
    getPublicBusiness(params.slug),
    getPublicDirectory(),
  ]);

  if (!business) notFound();

  // Record the view server-side so it cannot be inflated by a client script.
  // Fire-and-forget: analytics must never delay the profile.
  const requestHeaders = headers();
  const ipHash = hashIp(clientIpFrom(requestHeaders));
  void recordBusinessEvent(business.slug, 'VIEW', {
    userAgent: requestHeaders.get('user-agent'),
    ipHash,
    city: business.city,
    dedupeKey: ipHash
      ? `view:${business.slug}:${ipHash}:${new Date().toISOString().slice(0, 10)}`
      : undefined,
  });

  const category = categoryMeta(business.categorySlug);
  const products = business.offerings.filter((offering) => offering.kind === 'product');
  const services = business.offerings.filter((offering) => offering.kind === 'service');
  const editorial = source === 'editorial' || Boolean(business.sourceUrl);

  const related = directory.businesses
    .filter(
      (item) =>
        item.slug !== business.slug &&
        (item.categorySlug === business.categorySlug || item.region === business.region),
    )
    .slice(0, 4);

  const streetAddress = [business.address, business.locality].filter(Boolean).join(', ');
  const mapHref =
    typeof business.latitude === 'number' && typeof business.longitude === 'number'
      ? `https://www.openstreetmap.org/?mlat=${business.latitude}&mlon=${business.longitude}#map=17/${business.latitude}/${business.longitude}`
      : `https://www.openstreetmap.org/search?query=${encodeURIComponent(
          [business.name, streetAddress, business.city, 'Cameroon'].filter(Boolean).join(', '),
        )}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    description: business.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: streetAddress || undefined,
      addressLocality: business.city,
      addressRegion: business.region,
      addressCountry: 'CM',
    },
    telephone: business.phone ?? (business.whatsappNumber || undefined),
    url: business.website ?? business.sourceUrl,
    image: categoryImage(business.categorySlug),
  };

  const stats = [
    { label: 'Products', value: products.length, icon: Package },
    { label: 'Services', value: services.length, icon: Wrench },
    { label: 'Region', value: business.region, icon: MapPin },
  ];

  return (
    <div className="pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 opacity-70"
          style={{
            backgroundImage: `linear-gradient(160deg, rgba(4,7,20,0.72), rgba(6,12,32,0.9) 55%, rgba(4,7,20,0.98)), url(${
              categoryImage(business.categorySlug) ?? ''
            })`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(42,109,255,0.3),transparent_55%)]" />

        <div className="nova-container py-8 sm:py-12">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-cyan)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to directory
          </Link>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <Monogram name={business.name} categorySlug={business.categorySlug} size="xl" className="shadow-2xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/sector/${business.categorySlug}`}
                    className="chip border-white/20 bg-black/25 text-white/85 backdrop-blur"
                  >
                    <CategoryIcon icon={category.icon} className="h-3 w-3" />
                    {category.label}
                  </Link>
                  {business.verifiedBadge ? (
                    <span className="chip chip-lime border-white/20 bg-black/25 backdrop-blur">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </span>
                  ) : editorial ? (
                    <span className="chip border-white/20 bg-black/25 text-white/80 backdrop-blur">
                      <Sparkles className="h-3 w-3" />
                      Editorial profile
                    </span>
                  ) : null}
                </div>

                <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.02] text-white sm:text-5xl">
                  {business.name}
                </h1>
                <p className="mt-1 text-sm font-semibold text-white/70">
                  {business.sector} · {business.city}, {business.region}
                </p>
                {streetAddress ? (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[0.76rem] text-white/60">
                    <MapPin className="h-3 w-3" />
                    {streetAddress}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {business.whatsappNumber ? (
                <WhatsAppLink
                  slug={business.slug}
                  phone={business.whatsappNumber}
                  businessName={business.name}
                  className="btn btn-solar text-xs"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </WhatsAppLink>
              ) : business.website ? (
                <WebsiteLink
                  slug={business.slug}
                  href={business.website}
                  className="btn btn-solar text-xs"
                >
                  <Globe2 className="h-4 w-4" />
                  Visit website
                </WebsiteLink>
              ) : business.phone ? (
                <PhoneLink slug={business.slug} phone={business.phone} className="btn btn-solar text-xs">
                  <Phone className="h-4 w-4" />
                  Call
                </PhoneLink>
              ) : (
                <Link href="#claim" className="btn btn-solar text-xs">
                  <ShieldCheck className="h-4 w-4" />
                  Claim this profile
                </Link>
              )}
              {business.phone && (business.whatsappNumber || business.website) ? (
                <PhoneLink
                  slug={business.slug}
                  phone={business.phone}
                  className="btn btn-ghost border-white/25 bg-white/10 text-white text-xs"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </PhoneLink>
              ) : null}
              <SaveButton
                variant="button"
                slug={business.slug}
                name={business.name}
                city={business.city}
                region={business.region}
                sector={business.sector}
                className="border-white/25 bg-white/10 text-white"
              />
              <ShareButton title={business.name} />
            </div>
          </div>
        </div>
      </section>

      <div className="nova-container mt-6 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        {/* Main column */}
        <div className="space-y-6">
          <section className="panel p-5 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
                    <stat.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-2 font-display text-lg font-semibold text-[var(--nova-text)]">{stat.value}</p>
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-6 font-display text-lg font-semibold text-[var(--nova-text)]">About this business</h2>
            <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--nova-muted)]">{business.description}</p>

            {editorial ? (
              <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="inline-flex items-center gap-2 text-[0.68rem] text-[var(--nova-faint)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
                  Directory entry
                  {business.reviewedOn ? ` · reviewed ${formatDate(business.reviewedOn)}` : ''}
                </p>
                {business.sourceUrl ? (
                  <a
                    href={business.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-cyan)]"
                  >
                    Public source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            ) : null}

            <p className="mt-3 text-[0.68rem] leading-relaxed text-[var(--nova-faint)]">
              The products and services below are activity-level catalogue examples published by
              ERNEXIA. They describe what this kind of business typically offers, not a confirmed
              stock list. Contact the company to confirm availability, specifications and prices.
            </p>
          </section>

          {products.length > 0 ? (
            <section className="panel p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--nova-text)]">
                Products <span className="text-[0.72rem] font-semibold text-[var(--nova-faint)]">({products.length})</span>
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {products.map((offering) => (
                  <OfferingCard key={offering.id} offering={offering} business={business} />
                ))}
              </div>
            </section>
          ) : null}

          {services.length > 0 ? (
            <section className="panel p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--nova-text)]">
                Services <span className="text-[0.72rem] font-semibold text-[var(--nova-faint)]">({services.length})</span>
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {services.map((offering) => (
                  <OfferingCard key={offering.id} offering={offering} business={business} />
                ))}
              </div>
            </section>
          ) : null}

          {business.offerings.length === 0 ? (
            <section className="panel p-6 text-center">
              <p className="font-display text-base font-semibold text-[var(--nova-text)]">
                No products or services published yet
              </p>
              <p className="mt-1 text-sm text-[var(--nova-muted)]">
                Contact the business directly to ask what they currently offer.
              </p>
            </section>
          ) : null}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="panel p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Direct contact
            </p>
            <div className="mt-3 space-y-2">
              {business.whatsappNumber ? (
                <WhatsAppLink
                  slug={business.slug}
                  phone={business.whatsappNumber}
                  businessName={business.name}
                  className="flex items-center gap-3 rounded-xl border border-[#25D366]/30 bg-[#25D366]/10 p-3 transition-colors hover:bg-[#25D366]/15"
                >
                  <MessageCircle className="h-4 w-4 text-[#1fbe5b]" />
                  <span>
                    <span className="block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">WhatsApp</span>
                    <span className="text-[0.78rem] font-semibold text-[var(--nova-text)]">{business.whatsappNumber}</span>
                  </span>
                </WhatsAppLink>
              ) : null}
              {business.phone ? (
                <PhoneLink
                  slug={business.slug}
                  phone={business.phone}
                  className="flex items-center gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 transition-colors hover:border-[var(--nova-line-strong)]"
                >
                  <Phone className="h-4 w-4 text-[var(--nova-solar)]" />
                  <span>
                    <span className="block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">Phone</span>
                    <span className="text-[0.78rem] font-semibold text-[var(--nova-text)]">{business.phone}</span>
                  </span>
                </PhoneLink>
              ) : null}
              {business.email ? (
                <a
                  href={`mailto:${business.email}`}
                  className="flex items-center gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 transition-colors hover:border-[var(--nova-line-strong)]"
                >
                  <Mail className="h-4 w-4 text-[var(--nova-cyan)]" />
                  <span className="min-w-0">
                    <span className="block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">Email</span>
                    <span className="block truncate text-[0.78rem] font-semibold text-[var(--nova-text)]">{business.email}</span>
                  </span>
                </a>
              ) : null}
              {business.website ? (
                <WebsiteLink
                  slug={business.slug}
                  href={business.website}
                  className="flex items-center gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 transition-colors hover:border-[var(--nova-line-strong)]"
                >
                  <Globe2 className="h-4 w-4 text-[var(--nova-plasma)]" />
                  <span className="min-w-0">
                    <span className="block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">Website</span>
                    <span className="block truncate text-[0.78rem] font-semibold text-[var(--nova-text)]">
                      {business.website.replace(/^https?:\/\//, '')}
                    </span>
                  </span>
                </WebsiteLink>
              ) : null}
              {!business.whatsappNumber && !business.phone && !business.email && !business.website ? (
                <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                  <p className="text-[0.76rem] font-semibold text-[var(--nova-text)]">
                    No contact channel published
                  </p>
                  <p className="mt-1 text-[0.68rem] leading-relaxed text-[var(--nova-muted)]">
                    This profile is sourced from a public map record. Use the location below or claim
                    the profile to add verified contact details.
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="panel p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Location
            </p>
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-solar)]" />
              <div className="min-w-0">
                <p className="text-[0.8rem] font-semibold text-[var(--nova-text)]">
                  {streetAddress ? `${streetAddress}, ${business.city}` : business.city}
                </p>
                <p className="text-[0.7rem] text-[var(--nova-muted)]">{business.region} Region, Cameroon</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-cyan)]"
                  >
                    Open map
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    href={`/city/${placeSlug(business.city)}`}
                    className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-cyan)]"
                  >
                    More in {business.city}
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div id="claim" className="rounded-2xl border border-[var(--nova-solar)]/25 bg-[var(--nova-solar)]/8 p-4">
            <p className="inline-flex items-center gap-2 text-[0.7rem] font-bold text-[var(--nova-text)]">
              <CalendarCheck className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
              Is this your business?
            </p>
            <p className="mt-1 text-[0.7rem] leading-snug text-[var(--nova-muted)]">
              Claim this profile to update contact details and publish products and services.
            </p>
            <Link href="/contact" className="btn btn-solar mt-3 w-full text-xs">
              Claim profile
            </Link>
          </div>

          <p className="px-1 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
            ERNEXIA is a discovery layer. Always confirm prices and availability directly with the
            business before paying.
          </p>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="nova-container mt-14">
          <SectionHeading
            eyebrow="Nearby signal"
            title={<>More from {business.region} and {category.short}.</>}
            action={{ label: 'Explore all', href: '/explore' }}
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, index) => (
              <BusinessCard key={item.slug} business={item} editorial={editorial} rank={undefined} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
