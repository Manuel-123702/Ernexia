import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Globe2,
  MapPin,
  MessageCircle,
  Newspaper,
  Package,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { DirectoryBusiness } from '@/lib/db/directory';
import { categoryMeta } from '@/lib/constants/categories';
import { categoryImage, getBusinessImage } from '@/lib/constants/imagery';
import { Monogram } from '@/components/nova/monogram';
import { TiltCard } from '@/components/nova/tilt-card';
import { CategoryIcon } from '@/components/nova/category-icon';
import { SaveButton } from '@/components/nova/save-button';
import { PhoneLink, WebsiteLink, WhatsAppLink } from '@/components/nova/tracked-contact';

const ACCENTS: Record<string, { from: string; to: string; glow: string; text: string }> = {
  blue: { from: '#2A6DFF', to: '#0B2A5C', glow: 'rgba(42,109,255,0.35)', text: '#BFD4FF' },
  cyan: { from: '#1CB9D8', to: '#0A3E63', glow: 'rgba(63,224,255,0.35)', text: '#B9F4FF' },
  solar: { from: '#FF9A1F', to: '#7A2E00', glow: 'rgba(255,154,31,0.35)', text: '#FFE0B4' },
  plasma: { from: '#8B3FF0', to: '#2A1257', glow: 'rgba(176,107,255,0.35)', text: '#E5D0FF' },
  lime: { from: '#7FBF2A', to: '#1C3A08', glow: 'rgba(182,255,92,0.3)', text: '#E4FFC5' },
  rose: { from: '#E0356F', to: '#5A0F2C', glow: 'rgba(255,95,143,0.35)', text: '#FFCFDD' },
  emerald: { from: '#10A87A', to: '#053B2B', glow: 'rgba(52,224,161,0.3)', text: '#C6FFEA' },
  indigo: { from: '#4F46E5', to: '#17124D', glow: 'rgba(99,102,241,0.35)', text: '#D6D4FF' },
};

function accentOf(slug: string) {
  const accent = categoryMeta(slug).accent;
  return ACCENTS[accent] ?? ACCENTS.blue;
}

export function BusinessCard({
  business,
  rank,
  editorial,
  className = '',
}: {
  business: DirectoryBusiness;
  rank?: number;
  editorial?: boolean;
  className?: string;
}) {
  const accent = accentOf(business.categorySlug);
  const image = getBusinessImage(business.slug, business.categorySlug);
  const products = business.offerings.filter((offering) => offering.kind === 'product').length;
  const services = business.offerings.filter((offering) => offering.kind === 'service').length;

  return (
    <TiltCard className={`h-full ${className}`}>
      <article className="panel card-shine group flex h-full flex-col overflow-hidden">
        {/* Image-led header */}
        <div className="relative h-36 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}
          />
          {image ? (
            <div
              className="absolute inset-0 scale-105 bg-cover bg-center opacity-90 transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: `url(${image})` }}
              aria-hidden
            />
          ) : null}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(4,6,15,0.85)_100%)]" />

          <div className="absolute left-4 top-4 flex items-center gap-2">
            {typeof rank === 'number' ? (
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full border border-white/30 bg-black/35 px-2 font-display text-[0.65rem] font-bold text-white backdrop-blur">
                #{rank}
              </span>
            ) : null}
            <span className="chip border-white/25 bg-black/25 text-white/90 backdrop-blur">
              <CategoryIcon icon={categoryMeta(business.categorySlug).icon} className="h-3 w-3" />
              {categoryMeta(business.categorySlug).short}
            </span>
          </div>

          <div className="absolute right-4 top-4 flex flex-col items-end gap-1.5">
            {business.verifiedBadge ? (
              <span className="chip chip-lime border-white/20 bg-black/30 backdrop-blur">
                <BadgeCheck className="h-3 w-3" /> Verified
              </span>
            ) : editorial ? (
              <span className="chip border-white/20 bg-black/30 text-white/85 backdrop-blur">
                <Newspaper className="h-3 w-3" /> Editorial
              </span>
            ) : null}
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <Monogram name={business.name} categorySlug={business.categorySlug} size="md" />
            <div className="flex items-center gap-1.5 pb-1 text-[0.7rem] font-semibold text-white/85">
              <MapPin className="h-3.5 w-3.5 text-[#FFD08A]" />
              {business.city}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 p-5 bg-gradient-to-b from-transparent to-[var(--nova-panel-2)]/40">
          <div>
            <Link
              href={`/business/${business.slug}`}
              className="line-clamp-2 font-display text-[1.05rem] font-semibold leading-snug text-[var(--nova-text)] transition-colors hover:text-[var(--nova-cyan)]"
            >
              {business.name}
            </Link>
            <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[var(--nova-cyan)]">
              {business.sector} · <span className="text-[var(--nova-solar)]">{business.region}</span>
            </p>
          </div>

          <p className="line-clamp-2 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            {business.description}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            {products > 0 ? (
              <span className="chip chip-cyan shadow-sm shadow-[var(--nova-cyan)]/20">
                <Package className="h-3 w-3" /> {products} products
              </span>
            ) : null}
            {services > 0 ? (
              <span className="chip chip-solar shadow-sm shadow-[var(--nova-solar)]/20">
                <Wrench className="h-3 w-3" /> {services} services
              </span>
            ) : null}
          </div>

          <div className="mt-1 flex items-center gap-2 border-t border-[var(--nova-line)] pt-3">
            <Link
              href={`/business/${business.slug}`}
              className="group inline-flex flex-1 items-center justify-between rounded-lg px-2 py-1.5 text-[0.78rem] font-semibold text-[var(--nova-text)] transition-colors hover:bg-[var(--nova-line)]/30 hover:text-[var(--nova-cyan)]"
            >
              <span className="bg-gradient-to-r from-[var(--nova-cyan)] to-[var(--nova-plasma)] bg-clip-text text-transparent font-bold">
                Open profile
              </span>
              <ArrowUpRight className="h-4 w-4 text-[var(--nova-cyan)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            {business.whatsappNumber ? (
              <WhatsAppLink
                slug={business.slug}
                phone={business.whatsappNumber}
                businessName={business.name}
                aria-label={`Chat with ${business.name} on WhatsApp`}
                title="WhatsApp"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#25D366]/40 bg-[#25D366]/12 text-[#1fbe5b] transition-colors hover:bg-[#25D366]/25"
              >
                <MessageCircle className="h-4 w-4" />
              </WhatsAppLink>
            ) : business.website ? (
              <WebsiteLink
                slug={business.slug}
                href={business.website}
                aria-label={`Open the ${business.name} website`}
                title="Website"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-cyan)]/40 bg-[var(--nova-cyan)]/10 text-[var(--nova-cyan)] transition-colors hover:bg-[var(--nova-cyan)]/20"
              >
                <Globe2 className="h-4 w-4" />
              </WebsiteLink>
            ) : business.phone ? (
              <PhoneLink
                slug={business.slug}
                phone={business.phone}
                aria-label={`Call ${business.name}`}
                title={business.phone}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-solar)]/40 bg-[var(--nova-solar)]/10 text-[var(--nova-solar)] transition-colors hover:bg-[var(--nova-solar)]/20"
              >
                <Phone className="h-4 w-4" />
              </PhoneLink>
            ) : (
              <Link
                href={`/business/${business.slug}#claim`}
                aria-label={`Claim the ${business.name} profile`}
                title="Claim this profile"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-line-strong)] bg-[var(--nova-panel)] text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-lime)]"
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            )}
            <SaveButton
              slug={business.slug}
              name={business.name}
              city={business.city}
              region={business.region}
              sector={business.sector}
            />
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

export function BusinessRow({ business, editorial }: { business: DirectoryBusiness; editorial?: boolean }) {
  const accent = accentOf(business.categorySlug);
  const image = getBusinessImage(business.slug, business.categorySlug);
  return (
    <Link
      href={`/business/${business.slug}`}
      className="group flex items-center gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 transition-all hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]"
    >
      <div
        className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-sm font-bold text-white"
        style={{ background: `linear-gradient(140deg, ${accent.from}, ${accent.to})` }}
      >
        {image ? (
          <span
            className="absolute inset-0 bg-cover bg-center opacity-90"
            style={{ backgroundImage: `url(${image})` }}
            aria-hidden
          />
        ) : null}
        <span className="relative">{business.name.slice(0, 2).toUpperCase()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--nova-text)] group-hover:text-[var(--nova-cyan)]">
          {business.name}
        </p>
        <p className="truncate text-xs text-[var(--nova-muted)]">
          {business.sector} · {business.city}
        </p>
      </div>
      {business.verifiedBadge ? (
        <BadgeCheck className="h-4 w-4 shrink-0 text-[var(--nova-lime)]" />
      ) : editorial ? (
        <Newspaper className="h-4 w-4 shrink-0 text-[var(--nova-faint)]" />
      ) : null}
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--nova-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
