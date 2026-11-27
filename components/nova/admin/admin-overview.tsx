'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Copy,
  Eye,
  Landmark,
  Layers,
  MapPin,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
  Package,
} from 'lucide-react';
import { Reveal } from '@/components/nova/reveal';
import { SignalTrend, StatTile } from '@/components/nova/dashboard/primitives';
import { categoryMeta } from '@/lib/constants/categories';
import { formatNumber, formatXAF, relativeTime } from '@/lib/format';
import type { AdminData, AdminModule } from '@/components/nova/admin/types';

export function AdminOverview({
  data,
  onNavigate,
}: {
  data: AdminData;
  onNavigate: (module: AdminModule) => void;
}) {
  const { stats, signal } = data;
  const engagement = signal.totals.whatsapp + signal.totals.phone + signal.totals.website;
  const conversion = signal.totals.views > 0 ? (engagement / signal.totals.views) * 100 : 0;
  const topCategories = [...data.categories].sort((a, b) => b.count - a.count).slice(0, 6);
  const maxCategory = Math.max(1, ...topCategories.map((entry) => entry.count));

  const queues = [
    {
      label: 'Listings awaiting review',
      value: stats.pendingListings,
      icon: ShieldAlert,
      module: 'moderation' as AdminModule,
      accent: '#FF9A1F',
    },
    {
      label: 'Duplicate signals',
      value: stats.pendingDuplicates,
      icon: Copy,
      module: 'duplicates' as AdminModule,
      accent: '#FF6F91',
    },
    {
      label: 'Businesses pending review',
      value: stats.pendingBusinesses,
      icon: Building2,
      module: 'businesses' as AdminModule,
      accent: '#B06BFF',
    },
    {
      label: 'Duplicate records open',
      value: stats.pendingReviews,
      icon: Layers,
      module: 'duplicates' as AdminModule,
      accent: '#3FE0FF',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-[var(--nova-rose)]" />
            Platform command deck
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            ERNEXIA national pulse
          </h1>
          <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Live read of every business, listing, seller and payment on the platform. All figures
            come from the production database — nothing is estimated or simulated.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('moderation')}
            className="btn btn-signal text-xs"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Review queue
            {stats.pendingListings > 0 ? (
              <span className="rounded-full bg-[#04101f]/20 px-1.5 text-[0.56rem] font-bold">
                {stats.pendingListings}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('businesses')}
            className="btn btn-ghost text-xs"
          >
            <Building2 className="h-3.5 w-3.5" />
            All businesses
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={<Building2 className="h-4 w-4" />}
          label="Businesses"
          value={formatNumber(stats.totalBusinesses)}
          helper={`${stats.activeBusinesses} active · ${stats.suspendedBusinesses} suspended`}
          accent="#3FE0FF"
        />
        <StatTile
          icon={<Users className="h-4 w-4" />}
          label="Sellers"
          value={formatNumber(stats.totalSellers)}
          helper={`${stats.activeSubscriptions} active subscription${
            stats.activeSubscriptions === 1 ? '' : 's'
          }`}
          accent="#B6FF5C"
        />
        <StatTile
          icon={<Package className="h-4 w-4" />}
          label="Live listings"
          value={formatNumber(stats.totalProducts + stats.totalServices)}
          helper={`${stats.totalProducts} products · ${stats.totalServices} services`}
          accent="#FF9A1F"
        />
        <StatTile
          icon={<CircleDollarSign className="h-4 w-4" />}
          label="Verified revenue"
          value={formatXAF(stats.revenueXaf)}
          helper={`${stats.paidOrders} paid orders · ${formatXAF(stats.pendingRevenueXaf)} pending`}
          accent="#FF6F91"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Reveal>
          <div className="panel h-full p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                  National engagement
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-[var(--nova-text)]">
                  {formatNumber(signal.totals.views)} views ·{' '}
                  <span className="text-[var(--nova-cyan)]">{formatNumber(engagement)}</span> direct
                  actions
                </h2>
              </div>
              <span className="chip chip-cyan">
                <TrendingUp className="h-3 w-3" />
                {signal.windowDays}-day window
              </span>
            </div>
            <div className="mt-4">
              <SignalTrend series={signal.series} height={230} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'Views', value: signal.totals.views, icon: Eye, color: '#3FE0FF' },
                { label: 'WhatsApp', value: signal.totals.whatsapp, icon: MessageCircle, color: '#B6FF5C' },
                { label: 'Calls', value: signal.totals.phone, icon: Activity, color: '#FF9A1F' },
                { label: 'Contact rate', value: `${conversion.toFixed(1)}%`, icon: ArrowUpRight, color: '#B06BFF' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5"
                >
                  <item.icon className="h-3.5 w-3.5" style={{ color: item.color }} />
                  <p className="mt-1.5 font-display text-sm font-semibold text-[var(--nova-text)]">
                    {typeof item.value === 'number' ? formatNumber(item.value) : item.value}
                  </p>
                  <p className="text-[0.52rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="panel flex h-full flex-col p-5">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Attention queues
            </p>
            <div className="mt-3 space-y-2">
              {queues.map((queue) => (
                <button
                  key={queue.label}
                  type="button"
                  onClick={() => onNavigate(queue.module)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5 text-left transition-colors hover:border-[var(--nova-line-strong)]"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      color: queue.accent,
                      background: `color-mix(in srgb, ${queue.accent} 12%, transparent)`,
                    }}
                  >
                    <queue.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.72rem] font-semibold text-[var(--nova-text)]">
                      {queue.label}
                    </span>
                    <span className="block text-[0.56rem] text-[var(--nova-faint)]">
                      {queue.value === 0 ? 'Queue clear' : `${queue.value} waiting`}
                    </span>
                  </span>
                  <span
                    className={`font-display text-lg font-semibold ${
                      queue.value > 0 ? 'text-[var(--nova-text)]' : 'text-[var(--nova-faint)]'
                    }`}
                  >
                    {queue.value}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
              <div className="rounded-xl border border-[var(--nova-line)] p-2.5">
                <p className="inline-flex items-center gap-1 text-[0.52rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  <ShieldCheck className="h-3 w-3 text-[var(--nova-lime)]" />
                  Verified
                </p>
                <p className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                  {stats.verifiedBusinesses}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--nova-line)] p-2.5">
                <p className="inline-flex items-center gap-1 text-[0.52rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  <Sparkles className="h-3 w-3 text-[var(--nova-solar)]" />
                  Featured
                </p>
                <p className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                  {stats.featuredBusinesses}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Reveal>
          <div className="panel h-full p-5">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Sector mix
            </p>
            <div className="mt-3 space-y-2.5">
              {topCategories.map((entry) => {
                const meta = categoryMeta(entry.slug);
                return (
                  <div key={entry.slug}>
                    <div className="flex items-center justify-between text-[0.68rem]">
                      <span className="font-semibold text-[var(--nova-text)]">{meta.short}</span>
                      <span className="text-[var(--nova-faint)]">{entry.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--nova-line)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, (entry.count / maxCategory) * 100)}%`,
                          background: 'linear-gradient(90deg,#3FE0FF,#B06BFF)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <Link
              href="/categories"
              className="mt-4 inline-flex items-center gap-1 text-[0.64rem] font-bold text-[var(--nova-cyan)]"
            >
              Public category index
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="panel h-full p-5">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              City coverage
            </p>
            <div className="mt-3 space-y-1.5">
              {data.geography.cities.slice(0, 6).map((entry) => (
                <div
                  key={entry.city}
                  className="flex items-center justify-between rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-2.5 py-1.5 text-[0.68rem]"
                >
                  <span className="inline-flex items-center gap-1.5 text-[var(--nova-text)]">
                    <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                    {entry.city}
                  </span>
                  <span className="font-semibold text-[var(--nova-faint)]">{entry.count}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('geography')}
              className="mt-3 inline-flex items-center gap-1 text-[0.64rem] font-bold text-[var(--nova-cyan)]"
            >
              Full geography
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="panel h-full p-5">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Latest admin actions
            </p>
            <div className="mt-3 space-y-2">
              {data.auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
                    <CheckCircle2 className="h-3 w-3" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[0.66rem] font-semibold text-[var(--nova-text)]">
                      {log.action.replace(/_/g, ' ').toLowerCase()}
                    </p>
                    <p className="truncate text-[0.56rem] text-[var(--nova-faint)]">
                      {log.actorEmail} · {relativeTime(log.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              {data.auditLogs.length === 0 ? (
                <p className="text-[0.68rem] text-[var(--nova-faint)]">No audit entries yet.</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="mt-3 inline-flex items-center gap-1 text-[0.64rem] font-bold text-[var(--nova-cyan)]"
            >
              Full audit trail
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </Reveal>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-4 py-3 text-[0.62rem] text-[var(--nova-faint)]">
        <span className="inline-flex items-center gap-1.5">
          <Landmark className="h-3 w-3 text-[var(--nova-cyan)]" />
          Cameroon-wide coverage
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wrench className="h-3 w-3 text-[var(--nova-solar)]" />
          {data.categories.length} categories
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CreditCard className="h-3 w-3 text-[var(--nova-lime)]" />
          {data.payments.length} recent orders
        </span>
        <span className="ml-auto">
          Snapshot {new Date(data.generatedAt).toLocaleString('en-GB')}
        </span>
      </div>
    </div>
  );
}

