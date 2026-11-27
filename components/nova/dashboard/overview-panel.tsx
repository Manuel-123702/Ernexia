'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  ExternalLink,
  Eye,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { Monogram } from '@/components/nova/monogram';
import { CategoryIcon } from '@/components/nova/category-icon';
import { Reveal } from '@/components/nova/reveal';
import { RadialGauge, SignalTrend, StatTile, StatusPill } from '@/components/nova/dashboard/primitives';
import { categoryMeta } from '@/lib/constants/categories';
import { formatDate, formatNumber, formatXAF, relativeTime } from '@/lib/format';
import type {
  SellerBusiness,
  SellerData,
  SellerProduct,
  SellerService,
  SellerTab,
} from '@/components/nova/dashboard/types';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function completeness(business: SellerBusiness | undefined, productCount: number, serviceCount: number) {
  const checks = [
    { label: 'Business name and sector', done: Boolean(business?.name && business?.categorySlug) },
    { label: 'A useful description', done: (business?.description?.length ?? 0) >= 60 },
    { label: 'WhatsApp contact line', done: Boolean(business?.whatsappNumber) },
    { label: 'City and neighbourhood', done: Boolean(business?.city && business?.locality) },
    { label: 'A phone number or email', done: Boolean(business?.phone || business?.email) },
    { label: 'At least three offerings', done: productCount + serviceCount >= 3 },
  ];
  const score = Math.round((checks.filter((check) => check.done).length / checks.length) * 100);
  return { checks, score };
}

export function OverviewPanel({
  data,
  business,
  products,
  services,
  onNavigate,
  onAddProduct,
  onAddService,
  onEditBusiness,
}: {
  data: SellerData;
  business?: SellerBusiness;
  products: SellerProduct[];
  services: SellerService[];
  onNavigate: (tab: SellerTab) => void;
  onAddProduct: () => void;
  onAddService: () => void;
  onEditBusiness: (business: SellerBusiness) => void;
}) {
  const totalBusinesses = data.businesses.length;
  const category = categoryMeta(business?.categorySlug);
  const { checks, score } = completeness(business, products.length, services.length);
  const totals = data.analytics.totals;
  const engagement = totals.whatsapp + totals.phone + totals.website;
  const firstName = data.seller.fullName.split(' ')[0] || 'seller';
  const productsUsed = products.filter((product) => product.status !== 'ARCHIVED').length;
  const servicesUsed = services.filter((service) => service.status !== 'ARCHIVED').length;

  const recent = [
    ...products.map((product) => ({
      id: product.id,
      kind: 'Product' as const,
      title: product.title,
      status: product.status,
      moderationStatus: product.moderationStatus,
      price: product.price == null ? 'Price on request' : formatXAF(product.price),
      updatedAt: product.updatedAt,
    })),
    ...services.map((service) => ({
      id: service.id,
      kind: 'Service' as const,
      title: service.title,
      status: service.status,
      moderationStatus: service.moderationStatus,
      price: service.startingPrice == null ? 'Price on request' : formatXAF(service.startingPrice),
      updatedAt: service.updatedAt,
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const nextActions = [
    !business?.description || business.description.length < 60
      ? {
          title: 'Write a fuller business description',
          body: 'Buyers skim. Two or three sentences about what you sell and who you serve lifts response rates.',
          action: () => business && onEditBusiness(business),
          cta: 'Edit profile',
        }
      : null,
    products.length === 0
      ? {
          title: 'Publish your first product',
          body: 'Products make your profile tangible and give buyers something specific to ask about.',
          action: onAddProduct,
          cta: 'Add product',
        }
      : null,
    services.length === 0
      ? {
          title: 'Add a service offering',
          body: 'If you also take on work, a service listing captures buyers who are ready to book.',
          action: onAddService,
          cta: 'Add service',
        }
      : null,
    !data.advancedAnalytics && data.planCode === 'FREE'
      ? {
          title: 'Unlock deeper analytics',
          body: 'See which listings drive views and contact clicks, then double down on what works.',
          action: () => onNavigate('plan'),
          cta: 'Compare plans',
        }
      : null,
  ]
    .filter(Boolean)
    .slice(0, 3) as { title: string; body: string; action: () => void; cta: string }[];

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">
            <CalendarClock className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            {new Intl.DateTimeFormat('en-GB', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
            }).format(new Date())}
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-[var(--nova-text)] sm:text-4xl">
            {greeting()}, <span className="text-aurora">{firstName}.</span>
          </h1>
          <p className="mt-1.5 max-w-xl text-[0.82rem] leading-relaxed text-[var(--nova-muted)]">
            Here is the live state of your ERNEXIA presence — listings, contact signal and plan
            capacity. No invented numbers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onAddProduct} className="btn btn-signal text-xs">
            <Plus className="h-3.5 w-3.5" />
            New product
          </button>
          {business ? (
            <Link href={`/business/${business.slug}`} className="btn btn-ghost text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              View public profile
            </Link>
          ) : null}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={<Eye className="h-4 w-4" />}
          label="Profile views"
          value={formatNumber(totals.views)}
          helper="Across all your businesses, last 14 days"
          accent="#3FE0FF"
          trend="14d"
        />
        <StatTile
          icon={<MessageCircle className="h-4 w-4" />}
          label="WhatsApp clicks"
          value={formatNumber(totals.whatsapp)}
          helper="Buyers who opened a direct conversation"
          accent="#B6FF5C"
          trend="14d"
        />
        <StatTile
          icon={<Boxes className="h-4 w-4" />}
          label="Live offerings"
          value={products.length + services.length}
          helper={`${products.length} products · ${services.length} services`}
          accent="#FF9A1F"
        />
        <StatTile
          icon={<ShieldCheck className="h-4 w-4" />}
          label="Profile completeness"
          value={`${score}%`}
          helper={score === 100 ? 'Every core field is filled' : `${checks.filter((c) => c.done).length}/${checks.length} core fields complete`}
          accent="#B06BFF"
        />
      </div>

      {/* Chart + capacity */}
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Reveal>
          <div className="panel h-full p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                  Engagement signal
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-[var(--nova-text)]">
                  {formatNumber(engagement)} direct actions{' '}
                  <span className="text-[0.72rem] font-semibold text-[var(--nova-faint)]">
                    in {data.analytics.windowDays} days
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-3 text-[0.64rem] font-semibold text-[var(--nova-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
                  {totals.whatsapp + totals.phone > 0 ? 'Contact intent recorded' : 'Awaiting first signal'}
                </span>
              </div>
            </div>
            <div className="mt-4">
              <SignalTrend series={data.analytics.series} />
            </div>
            <p className="mt-2 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
              Views and contact clicks are recorded server-side from the public directory. Zeros
              mean no recorded events yet — they are never padded.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="panel flex h-full flex-col p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Plan capacity
              </p>
              <span className="chip chip-solar">{data.planName}</span>
            </div>

            <div className="mt-4 space-y-4">
              <RadialGauge
                value={totalBusinesses}
                max={data.maxBusinesses}
                label="Businesses"
                detail={`${Math.max(0, data.maxBusinesses - totalBusinesses)} slots available`}
                color="#3FE0FF"
              />
              <RadialGauge
                value={productsUsed}
                max={data.maxProducts}
                label="Products on this business"
                detail={`${Math.max(0, data.maxProducts - productsUsed)} slots available`}
                color="#FF9A1F"
              />
              <RadialGauge
                value={servicesUsed}
                max={data.maxServices}
                label="Services on this business"
                detail={`${Math.max(0, data.maxServices - servicesUsed)} slots available`}
                color="#B06BFF"
              />
            </div>

            <button
              type="button"
              onClick={() => onNavigate('plan')}
              className="btn btn-ghost mt-auto w-full text-xs"
            >
              <Rocket className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
              {data.planCode === 'FREE' ? 'Compare upgrade tiers' : 'Manage subscription'}
            </button>
          </div>
        </Reveal>
      </div>

      {/* Active business + next actions */}
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Reveal>
          <div className="panel h-full p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Active business
              </p>
              {data.businesses.length > 1 ? (
                <button
                  type="button"
                  onClick={() => onNavigate('businesses')}
                  className="inline-flex items-center gap-1 text-[0.66rem] font-bold text-[var(--nova-cyan)]"
                >
                  Switch business
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : null}
            </div>

            {business ? (
              <>
                <div className="mt-4 flex items-start gap-4">
                  <Monogram name={business.name} categorySlug={business.categorySlug} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusPill status={business.status} />
                      {business.verifiedBadge ? (
                        <span className="chip chip-lime text-[0.56rem]">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </span>
                      ) : null}
                      {business.isFeatured ? (
                        <span className="chip chip-solar text-[0.56rem]">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-semibold leading-tight text-[var(--nova-text)]">
                      {business.name}
                    </h3>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-[var(--nova-muted)]">
                      <CategoryIcon icon={category.icon} className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                      {category.label}
                      <span className="text-[var(--nova-faint)]">·</span>
                      {business.city}
                    </p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                  {business.description || 'No description yet. Add one so buyers know exactly what you do.'}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Products', value: products.length, icon: Package },
                    { label: 'Services', value: services.length, icon: Wrench },
                    { label: 'Health', value: `${score}%`, icon: ShieldCheck },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5"
                    >
                      <stat.icon className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                      <p className="mt-1.5 font-display text-base font-semibold text-[var(--nova-text)]">
                        {stat.value}
                      </p>
                      <p className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-1.5">
                  {checks.map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center gap-2 text-[0.72rem] text-[var(--nova-muted)]"
                    >
                      {check.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--nova-lime)]" />
                      ) : (
                        <CircleDashed className="h-3.5 w-3.5 shrink-0 text-[var(--nova-faint)]" />
                      )}
                      <span className={check.done ? '' : 'text-[var(--nova-faint)]'}>{check.label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onEditBusiness(business)}
                    className="btn btn-ghost text-xs"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Edit profile
                  </button>
                  <Link href={`/business/${business.slug}`} className="btn btn-ghost text-xs">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Open public page
                  </Link>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--nova-line-strong)] p-6 text-center">
                <p className="text-sm font-semibold text-[var(--nova-text)]">No business yet</p>
                <p className="mt-1 text-[0.74rem] text-[var(--nova-muted)]">
                  Create your first business to start publishing products and services.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('businesses')}
                  className="btn btn-signal mt-4 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create a business
                </button>
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="panel flex h-full flex-col p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Next best actions
            </p>
            <div className="mt-3 space-y-2">
              {nextActions.length > 0 ? (
                nextActions.map((action, index) => (
                  <div
                    key={action.title}
                    className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--nova-blue)]/12 font-display text-[0.58rem] font-bold text-[var(--nova-cyan)]">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">
                          {action.title}
                        </p>
                        <p className="mt-0.5 text-[0.68rem] leading-snug text-[var(--nova-faint)]">
                          {action.body}
                        </p>
                        <button
                          type="button"
                          onClick={action.action}
                          className="mt-1.5 inline-flex items-center gap-1 text-[0.64rem] font-bold text-[var(--nova-cyan)]"
                        >
                          {action.cta}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/8 p-4">
                  <p className="inline-flex items-center gap-2 text-[0.78rem] font-bold text-[var(--nova-lime)]">
                    <CheckCircle2 className="h-4 w-4" />
                    Everything core is in place
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-[var(--nova-muted)]">
                    Keep listings accurate and respond quickly to buyer messages. That is the
                    strongest signal you can send.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-auto rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/45 p-3">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                Direct contact channels
              </p>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[0.72rem]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--nova-muted)]">
                    <MessageCircle className="h-3 w-3 text-[#1fbe5b]" />
                    WhatsApp
                  </span>
                  <span className="font-semibold text-[var(--nova-text)]">
                    {business?.whatsappNumber ?? 'Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[0.72rem]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--nova-muted)]">
                    <Phone className="h-3 w-3 text-[var(--nova-solar)]" />
                    Phone
                  </span>
                  <span className="font-semibold text-[var(--nova-text)]">
                    {business?.phone ?? 'Not set'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Recent listings */}
      <Reveal>
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--nova-line)] p-5">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Recently touched
              </p>
              <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                Listings for {business?.name ?? 'your business'}
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="btn btn-ghost text-xs"
              >
                <Package className="h-3.5 w-3.5" />
                Products
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="btn btn-ghost text-xs"
              >
                <Wrench className="h-3.5 w-3.5" />
                Services
              </button>
            </div>
          </div>

          {recent.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[var(--nova-text)]">Nothing published yet</p>
              <p className="mt-1 text-[0.74rem] text-[var(--nova-muted)]">
                Add a product or service to turn this profile into a working storefront.
              </p>
              <button type="button" onClick={onAddProduct} className="btn btn-signal mt-4 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add your first product
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--nova-line)]">
              {recent.map((item) => (
                <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      item.kind === 'Product'
                        ? 'bg-[var(--nova-cyan)]/12 text-[var(--nova-cyan)]'
                        : 'bg-[var(--nova-solar)]/12 text-[var(--nova-solar)]'
                    }`}
                  >
                    {item.kind === 'Product' ? (
                      <Package className="h-4 w-4" />
                    ) : (
                      <Wrench className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8rem] font-semibold text-[var(--nova-text)]">
                      {item.title}
                    </p>
                    <p className="text-[0.62rem] text-[var(--nova-faint)]">
                      {item.kind} · {item.price} · updated {relativeTime(item.updatedAt)}
                    </p>
                  </div>
                  <StatusPill status={item.status} />
                  {item.moderationStatus === 'PENDING_REVIEW' ? (
                    <span className="hidden text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-solar)] sm:inline">
                      In review
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      {data.payments.length > 0 ? (
        <Reveal>
          <div className="panel overflow-hidden">
            <div className="border-b border-[var(--nova-line)] p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Billing history
              </p>
              <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                Recent payment orders
              </h2>
            </div>
            <div className="divide-y divide-[var(--nova-line)]">
              {data.payments.slice(0, 5).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-[0.76rem] font-semibold text-[var(--nova-text)]">
                      {formatXAF(payment.amount)}{' '}
                      <span className="font-normal text-[var(--nova-faint)]">
                        · {payment.itemType.toLowerCase()}
                      </span>
                    </p>
                    <p className="text-[0.6rem] text-[var(--nova-faint)]">
                      {payment.orderId} · {formatDate(payment.createdAt)}
                    </p>
                  </div>
                  <StatusPill status={payment.status} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      ) : null}
    </div>
  );
}
