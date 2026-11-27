'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Building2,
  ChevronDown,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Rocket,
  Settings2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { Monogram } from '@/components/nova/monogram';
import { ThemeToggle } from '@/components/nova/theme-toggle';
import { Atmosphere } from '@/components/nova/atmosphere';
import { OverviewPanel } from '@/components/nova/dashboard/overview-panel';
import { BusinessesPanel } from '@/components/nova/dashboard/businesses-panel';
import { ListingsPanel } from '@/components/nova/dashboard/listings-panel';
import { AnalyticsPanel } from '@/components/nova/dashboard/analytics-panel';
import { VerificationPanel } from '@/components/nova/dashboard/verification-panel';
import { PlanPanel } from '@/components/nova/dashboard/plan-panel';
import { AccountPanel } from '@/components/nova/dashboard/account-panel';
import type { SellerData, SellerTab } from '@/components/nova/dashboard/types';
import type { PlanView } from '@/lib/data/plans';
import { categoryMeta } from '@/lib/constants/categories';

const TABS: {
  id: SellerTab;
  label: string;
  icon: typeof LayoutDashboard;
  short: string;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, short: 'Home' },
  { id: 'businesses', label: 'Businesses', icon: Building2, short: 'Biz' },
  { id: 'products', label: 'Products', icon: Package, short: 'Goods' },
  { id: 'services', label: 'Services', icon: Wrench, short: 'Work' },
  { id: 'verification', label: 'Verification', icon: BadgeCheck, short: 'Trust' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, short: 'Data' },
  { id: 'plan', label: 'Plan', icon: Rocket, short: 'Plan' },
  { id: 'account', label: 'Account', icon: Settings2, short: 'You' },
];

function ConsoleSkeleton() {
  return (
    <div className="relative min-h-screen">
      <Atmosphere />
      <div className="relative mx-auto flex max-w-[1500px] gap-5 px-4 py-6">
        <div className="hidden w-[248px] shrink-0 rounded-3xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-4 lg:block">
          <div className="skeleton h-9 w-32 rounded-xl" />
          <div className="mt-6 space-y-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="skeleton h-10 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div className="skeleton h-16 rounded-2xl" />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton h-28 rounded-2xl" />
            ))}
          </div>
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function SellerConsole({ plans }: { plans: PlanView[] }) {
  const router = useRouter();
  const [data, setData] = useState<SellerData | null>(null);
  const [tab, setTab] = useState<SellerTab>('overview');
  const [listingKind, setListingKind] = useState<'product' | 'service'>('product');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [businessMenu, setBusinessMenu] = useState(false);

  const load = useCallback(
    async (soft = false) => {
      if (soft) setRefreshing(true);
      try {
        const response = await fetch('/api/seller/data', { cache: 'no-store' });
        if (response.status === 401) {
          router.replace('/login?next=/dashboard');
          return;
        }
        const payload = (await response.json().catch(() => null)) as SellerData | null;
        if (!response.ok || !payload?.ok) {
          setError(payload ? 'Could not load your console data.' : 'Network error.');
          return;
        }
        setData(payload);
        setError('');
      } catch {
        setError('Network error. Check your connection and retry.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const business = useMemo(
    () => data?.businesses.find((entry) => entry.id === data.activeBizId),
    [data],
  );

  const products = useMemo(
    () => (data ? data.products.filter((row) => row.businessId === business?.id) : []),
    [data, business?.id],
  );
  const services = useMemo(
    () => (data ? data.services.filter((row) => row.businessId === business?.id) : []),
    [data, business?.id],
  );

  const productCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    data?.products.forEach((row) => {
      counts[row.businessId] = (counts[row.businessId] ?? 0) + 1;
    });
    return counts;
  }, [data]);

  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    data?.services.forEach((row) => {
      counts[row.businessId] = (counts[row.businessId] ?? 0) + 1;
    });
    return counts;
  }, [data]);

  async function switchBusiness(id: string) {
    setBusinessMenu(false);
    if (id === data?.activeBizId) return;
    try {
      const response = await fetch('/api/seller/active-business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: id }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        toast.error(payload.message ?? 'Could not switch business.');
        return;
      }
      await load(true);
      toast.success('Business context switched');
    } catch {
      toast.error('Network error while switching business.');
    }
  }

  async function signOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/');
      router.refresh();
    }
  }

  function navigate(next: SellerTab, kind?: 'product' | 'service') {
    if (kind) setListingKind(kind);
    setTab(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loading) return <ConsoleSkeleton />;

  if (!data) {
    return (
      <div className="relative flex min-h-screen items-center justify-center px-4">
        <Atmosphere />
        <div className="panel relative w-full max-w-md p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-rose)]/12 text-[var(--nova-rose)]">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <h1 className="mt-3 font-display text-lg font-semibold text-[var(--nova-text)]">
            Console unavailable
          </h1>
          <p className="mt-1 text-[0.78rem] text-[var(--nova-muted)]">{error || 'Unknown error.'}</p>
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => load()} className="btn btn-signal text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
            <Link href="/" className="btn btn-ghost text-xs">
              Back to site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const category = categoryMeta(business?.categorySlug);
  const activeProducts = data.products.filter((row) => row.status !== 'ARCHIVED').length;
  const activeServices = data.services.filter((row) => row.status !== 'ARCHIVED').length;

  const badges: Partial<Record<SellerTab, number | string>> = {
    businesses: data.businesses.length,
    products: activeProducts,
    services: activeServices,
    verification: business?.verifiedBadge
      ? '✓'
      : business?.verification?.status === 'PENDING'
        ? '…'
        : undefined,
  };

  return (
    <div className="relative min-h-screen">
      <Atmosphere />

      <div className="relative mx-auto flex max-w-[1540px] gap-5 px-3 pb-24 pt-4 sm:px-5 lg:pb-8 lg:pt-6">
        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[250px] shrink-0 flex-col overflow-y-auto rounded-3xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-3.5 backdrop-blur-xl lg:flex">
          <Link href="/" className="inline-block px-1.5 py-2 transition-transform hover:scale-105">
            <img src="/logo.png" alt="ERNEXIA" className="h-9 w-auto object-contain" />
          </Link>

          {/* Business switcher */}
          <div className="relative mt-4">
            <button
              type="button"
              onClick={() => setBusinessMenu((open) => !open)}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5 text-left transition-colors hover:border-[var(--nova-line-strong)]"
              aria-expanded={businessMenu}
            >
              {business ? (
                <Monogram name={business.name} categorySlug={business.categorySlug} size="sm" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
                  <Building2 className="h-4 w-4" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.76rem] font-semibold text-[var(--nova-text)]">
                  {business?.name ?? 'No business yet'}
                </span>
                <span className="block truncate text-[0.56rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  {business ? `${category.short} · ${business.city}` : 'Create one to begin'}
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[var(--nova-faint)] transition-transform ${
                  businessMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {businessMenu ? (
              <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
                {data.businesses.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => switchBusiness(entry.id)}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--nova-panel-2)] ${
                      entry.id === data.activeBizId ? 'bg-[var(--nova-blue)]/10' : ''
                    }`}
                  >
                    <Monogram name={entry.name} categorySlug={entry.categorySlug} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                        {entry.name}
                      </span>
                      <span className="block truncate text-[0.54rem] text-[var(--nova-faint)]">
                        {entry.city}
                      </span>
                    </span>
                    {entry.id === data.activeBizId ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--nova-cyan)]" />
                    ) : null}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setBusinessMenu(false);
                    navigate('businesses');
                  }}
                  className="flex w-full items-center gap-2 border-t border-[var(--nova-line)] px-3 py-2 text-[0.68rem] font-bold text-[var(--nova-cyan)]"
                >
                  <Plus className="h-3 w-3" />
                  Manage businesses
                </button>
              </div>
            ) : null}
          </div>

          <nav className="mt-4 space-y-1" aria-label="Seller console">
            {TABS.map((entry) => {
              const active = tab === entry.id;
              const badge = badges[entry.id];
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => navigate(entry.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.76rem] font-semibold transition-colors ${
                    active
                      ? 'bg-[linear-gradient(100deg,rgba(63,224,255,0.14),rgba(176,107,255,0.1))] text-[var(--nova-text)] ring-1 ring-[var(--nova-cyan)]/30'
                      : 'text-[var(--nova-muted)] hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-text)]'
                  }`}
                >
                  <entry.icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[var(--nova-cyan)]' : 'text-[var(--nova-faint)]'
                    }`}
                  />
                  <span className="flex-1">{entry.label}</span>
                  {badge !== undefined ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[0.54rem] font-bold ${
                        active
                          ? 'bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                          : 'bg-[var(--nova-panel-2)] text-[var(--nova-faint)]'
                      }`}
                    >
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2 pt-4">
            <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
              <p className="inline-flex items-center gap-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                <Rocket className="h-3 w-3 text-[var(--nova-solar)]" />
                {data.planName} plan
              </p>
              <div className="mt-2 space-y-1.5">
                {[
                  {
                    label: 'Businesses',
                    used: data.businesses.length,
                    max: data.maxBusinesses,
                  },
                  { label: 'Products', used: activeProducts, max: data.maxProducts },
                  { label: 'Services', used: activeServices, max: data.maxServices },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-[0.56rem] font-semibold text-[var(--nova-muted)]">
                      <span>{row.label}</span>
                      <span>
                        {row.used}/{row.max}
                      </span>
                    </div>
                    <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-[var(--nova-line)]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#3FE0FF,#B06BFF)]"
                        style={{
                          width: `${Math.min(100, (row.used / Math.max(1, row.max)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {data.planCode === 'FREE' ? (
                <button
                  type="button"
                  onClick={() => navigate('plan')}
                  className="mt-2.5 inline-flex items-center gap-1 text-[0.6rem] font-bold text-[var(--nova-cyan)]"
                >
                  Upgrade capacity
                  <ExternalLink className="h-2.5 w-2.5" />
                </button>
              ) : null}
            </div>

            <Link
              href="/explore"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-[0.7rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-text)]"
            >
              <Compass className="h-3.5 w-3.5" />
              Public directory
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[0.7rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-rose)]/10 hover:text-[var(--nova-rose)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </aside>

        {/* ── Main ────────────────────────────────────────────────────── */}
        <div className="min-w-0 flex-1">
          <header className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel)] px-3 py-2.5 backdrop-blur-xl sm:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="lg:hidden">
                <Link href="/" aria-label="ERNEXIA home">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#3FE0FF,#1455B8_55%,#B06BFF)]">
                    <Sparkles className="h-4 w-4 text-[#04101f]" />
                  </span>
                </Link>
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                  {business?.name ?? 'Your ERNEXIA account'}
                </p>
                <p className="truncate text-[0.56rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  {tab === 'overview' ? 'Mission overview' : TABS.find((entry) => entry.id === tab)?.label}
                  {business ? ` · ${business.city}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {refreshing ? (
                <span className="hidden items-center gap-1 text-[0.6rem] font-semibold text-[var(--nova-faint)] sm:inline-flex">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Syncing
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => load(true)}
                className="rounded-xl border border-[var(--nova-line)] p-2 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                aria-label="Refresh console data"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <ThemeToggle />
              {business ? (
                <Link
                  href={`/business/${business.slug}`}
                  className="hidden items-center gap-1 rounded-xl border border-[var(--nova-line)] px-2.5 py-2 text-[0.62rem] font-bold text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)] sm:inline-flex"
                >
                  <ExternalLink className="h-3 w-3" />
                  Public page
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => navigate('plan')}
                className="btn btn-signal px-2.5 py-2 text-[0.62rem]"
              >
                <Rocket className="h-3 w-3" />
                <span className="hidden sm:inline">{data.planName}</span>
              </button>
            </div>
          </header>

          {error ? (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 px-3 py-2 text-[0.7rem] text-[var(--nova-rose)]">
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" />
                {error}
              </span>
              <button type="button" onClick={() => load(true)} className="font-bold underline">
                Retry
              </button>
            </div>
          ) : null}

          {tab === 'overview' ? (
            <OverviewPanel
              data={data}
              business={business}
              products={products}
              services={services}
              onNavigate={(next) => navigate(next)}
              onAddProduct={() => navigate('products', 'product')}
              onAddService={() => navigate('services', 'service')}
              onEditBusiness={() => navigate('businesses')}
            />
          ) : null}

          {tab === 'businesses' ? (
            <BusinessesPanel
              businesses={data.businesses}
              activeBizId={data.activeBizId}
              maxBusinesses={data.maxBusinesses}
              productCounts={productCounts}
              serviceCounts={serviceCounts}
              onRefresh={() => load(true)}
              onSwitch={switchBusiness}
            />
          ) : null}

          {tab === 'products' || tab === 'services' ? (
            <ListingsPanel
              kind={tab === 'products' ? 'product' : 'service'}
              business={business}
              products={data.products}
              services={data.services}
              maxProducts={data.maxProducts}
              maxServices={data.maxServices}
              onRefresh={() => load(true)}
              onAddKind={(next) => {
                if (next === 'product') navigate('products', 'product');
                else navigate('services', 'service');
              }}
              onSwitchKind={(next) => navigate(next === 'product' ? 'products' : 'services', next)}
            />
          ) : null}

          {tab === 'analytics' ? (
            <AnalyticsPanel data={data} business={business} onNavigate={(next) => navigate(next)} />
          ) : null}

          {tab === 'verification' ? (
            <VerificationPanel
              data={data}
              business={business}
              onRefresh={() => load(true)}
              onNavigate={(next) => navigate(next)}
            />
          ) : null}

          {tab === 'plan' ? (
            <PlanPanel data={data} plans={plans} onRefresh={() => load(true)} />
          ) : null}

          {tab === 'account' ? (
            <AccountPanel data={data} onRefresh={() => load(true)} onSignOut={signOut} />
          ) : null}
        </div>
      </div>

      {/* ── Mobile dock ──────────────────────────────────────────────── */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Seller console mobile navigation"
      >
        {TABS.map((entry) => {
          const active = tab === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => navigate(entry.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[0.5rem] font-bold uppercase tracking-[0.06em] ${
                active ? 'text-[var(--nova-cyan)]' : 'text-[var(--nova-faint)]'
              }`}
            >
              <entry.icon className="h-4 w-4" />
              {entry.short}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
