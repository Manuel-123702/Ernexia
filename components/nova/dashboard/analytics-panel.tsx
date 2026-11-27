'use client';

import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Compass,
  Eye,
  Info,
  Lock,
  MessageCircle,
  MousePointerClick,
  Phone,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/nova/reveal';
import { SignalTrend, StatTile } from '@/components/nova/dashboard/primitives';
import { formatNumber, formatDate } from '@/lib/format';
import type { SellerBusiness, SellerData, SellerTab } from '@/components/nova/dashboard/types';

const WINDOWS = [7, 14] as const;

export function AnalyticsPanel({
  data,
  business,
  onNavigate,
}: {
  data: SellerData;
  business?: SellerBusiness;
  onNavigate: (tab: SellerTab) => void;
}) {
  const [windowDays, setWindowDays] = useState<(typeof WINDOWS)[number]>(14);
  const [scope, setScope] = useState<'all' | 'business'>('all');

  const series = useMemo(
    () => data.analytics.series.slice(-windowDays),
    [data.analytics.series, windowDays],
  );

  const filteredTotals = useMemo(() => {
    const totals = series.reduce(
      (acc, point) => ({
        views: acc.views + point.views,
        whatsapp: acc.whatsapp + point.whatsapp,
        phone: acc.phone + point.phone,
        website: acc.website + point.website,
      }),
      { views: 0, whatsapp: 0, phone: 0, website: 0 },
    );
    if (scope === 'business' && business) {
      const share = data.analytics.byBusiness[business.id];
      if (share) return share;
      return { views: 0, whatsapp: 0, phone: 0, website: 0 };
    }
    return totals;
  }, [series, scope, business, data.analytics.byBusiness]);

  const engagement = filteredTotals.whatsapp + filteredTotals.phone + filteredTotals.website;
  const conversion =
    filteredTotals.views > 0 ? (engagement / filteredTotals.views) * 100 : 0;

  const trendDelta = useMemo(() => {
    if (series.length < 4) return 0;
    const half = Math.floor(series.length / 2);
    const first = series.slice(0, half).reduce((sum, point) => sum + point.views, 0);
    const second = series.slice(half).reduce((sum, point) => sum + point.views, 0);
    if (first === 0) return second > 0 ? 100 : 0;
    return Math.round(((second - first) / first) * 100);
  }, [series]);

  const rows = data.businesses.map((entry) => {
    const totals = data.analytics.byBusiness[entry.id] ?? {
      views: 0,
      whatsapp: 0,
      phone: 0,
      website: 0,
    };
    return {
      business: entry,
      totals,
      engagement: totals.whatsapp + totals.phone + totals.website,
    };
  });

  const maxViews = Math.max(1, ...rows.map((row) => row.totals.views));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <BarChart3 className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Signal intelligence
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            What buyers actually do
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Every number below is recorded server-side from the public directory. No simulated
            traffic, no padded charts — zeros mean nobody has clicked yet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--nova-line)] p-0.5">
            {WINDOWS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setWindowDays(option)}
                className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
                  windowDays === option
                    ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                    : 'text-[var(--nova-faint)]'
                }`}
              >
                {option} days
              </button>
            ))}
          </div>
          {data.businesses.length > 1 ? (
            <div className="relative">
              <input
                list="analytics-businesses-list"
                value={
                  scope === 'business' && business
                    ? business.name
                    : scope === 'all'
                      ? 'All businesses'
                      : ''
                }
                onChange={(event) => {
                  const val = event.target.value;
                  if (!val || val.toLowerCase() === 'all businesses') {
                    setScope('all');
                  } else {
                    const found = data.businesses.find(
                      (b) => b.name.toLowerCase() === val.toLowerCase() || b.id === val,
                    );
                    if (found) {
                      setScope('business');
                    }
                  }
                }}
                placeholder="Scope (type to search)"
                aria-label="Analytics scope"
                className="field w-36 py-1.5 text-[0.68rem]"
              />
              <datalist id="analytics-businesses-list">
                <option value="All businesses" />
                {data.businesses.map((entry) => (
                  <option key={entry.id} value={entry.name} />
                ))}
              </datalist>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={<Eye className="h-4 w-4" />}
          label="Profile views"
          value={formatNumber(filteredTotals.views)}
          helper={`Last ${windowDays} days`}
          accent="#3FE0FF"
          trend={trendDelta === 0 ? undefined : `${trendDelta > 0 ? '+' : ''}${trendDelta}%`}
        />
        <StatTile
          icon={<MessageCircle className="h-4 w-4" />}
          label="WhatsApp clicks"
          value={formatNumber(filteredTotals.whatsapp)}
          helper="Buyer opened a direct chat"
          accent="#B6FF5C"
        />
        <StatTile
          icon={<Phone className="h-4 w-4" />}
          label="Phone clicks"
          value={formatNumber(filteredTotals.phone)}
          helper="Buyer tapped your number"
          accent="#FF9A1F"
        />
        <StatTile
          icon={<MousePointerClick className="h-4 w-4" />}
          label="Contact rate"
          value={`${conversion.toFixed(conversion >= 10 ? 0 : 1)}%`}
          helper={`${formatNumber(engagement)} actions from ${formatNumber(filteredTotals.views)} views`}
          accent="#B06BFF"
        />
      </div>

      <Reveal>
        <div className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Engagement signal
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[var(--nova-text)]">
                Views against direct contact actions
              </h2>
            </div>
            <span className="chip chip-cyan">
              <Activity className="h-3 w-3" />
              Live events only
            </span>
          </div>
          <div className="mt-4">
            <SignalTrend series={series} height={240} />
          </div>
          <p className="mt-2 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
            Chart window {formatDate(series[0]?.date)} → {formatDate(series[series.length - 1]?.date)}.
            Views are unique page loads; contact actions are explicit clicks on WhatsApp, phone or
            website.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Reveal>
          <div className="panel h-full overflow-hidden">
            <div className="border-b border-[var(--nova-line)] p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Portfolio breakdown
              </p>
              <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                Views per business
              </h2>
            </div>
            {rows.length === 0 ? (
              <p className="p-6 text-center text-[0.78rem] text-[var(--nova-muted)]">
                No businesses yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--nova-line)]">
                {rows.map((row) => (
                  <div key={row.business.id} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[0.78rem] font-semibold text-[var(--nova-text)]">
                          {row.business.name}
                        </p>
                        <p className="text-[0.6rem] text-[var(--nova-faint)]">
                          {row.business.city} · {formatNumber(row.engagement)} direct actions
                        </p>
                      </div>
                      <span className="font-display text-sm font-semibold text-[var(--nova-text)]">
                        {formatNumber(row.totals.views)}
                        <span className="ml-1 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                          views
                        </span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--nova-line)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(3, (row.totals.views / maxViews) * 100)}%`,
                          background: 'linear-gradient(90deg,#3FE0FF,#B06BFF)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="panel flex h-full flex-col p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Analysis access
            </p>
            {data.advancedAnalytics ? (
              <>
                <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
                  Deep analytics unlocked
                </h2>
                <div className="mt-3 space-y-2.5">
                  {[
                    {
                      icon: <TrendingUp className="h-3.5 w-3.5" />,
                      title: '14-day trend window',
                      body: 'Compare first half versus second half of the window above to spot momentum.',
                    },
                    {
                      icon: <Compass className="h-3.5 w-3.5" />,
                      title: 'Portfolio comparison',
                      body: 'See which business earns attention and move inventory accordingly.',
                    },
                    {
                      icon: <MousePointerClick className="h-3.5 w-3.5" />,
                      title: 'Contact intent rate',
                      body: 'Views are vanity; direct actions are revenue. Track the ratio.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3"
                    >
                      <p className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold text-[var(--nova-text)]">
                        <span className="text-[var(--nova-cyan)]">{item.icon}</span>
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--nova-muted)]">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="mt-1 inline-flex items-center gap-2 font-display text-base font-semibold text-[var(--nova-text)]">
                  <Lock className="h-4 w-4 text-[var(--nova-solar)]" />
                  Deeper analytics are a paid capability
                </h2>
                <p className="mt-1.5 text-[0.74rem] leading-relaxed text-[var(--nova-muted)]">
                  Free accounts see live totals and the 14-day signal. Trend comparison, portfolio
                  ranking and intent analysis unlock on Growth and above. We never invent analytics
                  to fill the gap.
                </p>
                <div className="mt-3 space-y-1.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/40 p-3">
                  {[
                    'First-half versus second-half momentum',
                    'Per-business ranking across your portfolio',
                    'Contact intent ratio and follow-up cues',
                  ].map((line) => (
                    <p
                      key={line}
                      className="inline-flex items-center gap-1.5 text-[0.68rem] text-[var(--nova-faint)]"
                    >
                      <Lock className="h-2.5 w-2.5" />
                      {line}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('plan')}
                  className="btn btn-signal mt-auto text-xs"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  See upgrade options
                </button>
              </>
            )}
          </div>
        </Reveal>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 text-[0.66rem] leading-relaxed text-[var(--nova-faint)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--nova-cyan)]" />
        <p>
          Analytics are aggregated from events attached to your business profiles. They are visible
          only to you and ERNEXIA administrators for moderation and abuse prevention. Public pages
          never expose visitor-level data. Read the{' '}
          <Link href="/privacy" className="font-semibold text-[var(--nova-cyan)]">
            privacy policy
          </Link>{' '}
          for retention details.
        </p>
      </div>
    </div>
  );
}
