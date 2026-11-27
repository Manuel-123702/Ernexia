'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Building2,
  Compass,
  CreditCard,
  Copy,
  Gauge,
  Layers,
  Loader2,
  LogOut,
  MapPin,
  Megaphone,
  RefreshCw,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { toast } from 'sonner';
import { Atmosphere } from '@/components/nova/atmosphere';
import { ThemeToggle } from '@/components/nova/theme-toggle';
import { AdminOverview } from '@/components/nova/admin/admin-overview';
import { AdminBusinesses } from '@/components/nova/admin/admin-businesses';
import { AdminModeration, AdminDuplicates } from '@/components/nova/admin/admin-moderation';
import { AdminVerification } from '@/components/nova/admin/admin-verification';
import { AdminPlans, AdminPayments, AdminAdvertising } from '@/components/nova/admin/admin-commerce';
import { AdminGeography, AdminAudit, AdminSettings } from '@/components/nova/admin/admin-ops';
import type { AdminData, AdminModule } from '@/components/nova/admin/types';

const MODULES: {
  id: AdminModule;
  label: string;
  icon: typeof Gauge;
  group: 'Command' | 'Trust' | 'Commerce' | 'System';
}[] = [
  { id: 'overview', label: 'Overview', icon: Gauge, group: 'Command' },
  { id: 'businesses', label: 'Businesses', icon: Building2, group: 'Command' },
  { id: 'moderation', label: 'Moderation', icon: ShieldAlert, group: 'Trust' },
  { id: 'duplicates', label: 'Duplicates', icon: Copy, group: 'Trust' },
  { id: 'verification', label: 'Verification', icon: BadgeCheck, group: 'Trust' },
  { id: 'plans', label: 'Plans', icon: Layers, group: 'Commerce' },
  { id: 'payments', label: 'Payments', icon: CreditCard, group: 'Commerce' },
  { id: 'advertising', label: 'Advertising', icon: Megaphone, group: 'Commerce' },
  { id: 'geography', label: 'Geography', icon: MapPin, group: 'System' },
  { id: 'audit', label: 'Audit', icon: Terminal, group: 'System' },
  { id: 'settings', label: 'Settings', icon: Settings2, group: 'System' },
];

const GROUPS = ['Command', 'Trust', 'Commerce', 'System'] as const;

function AdminSkeleton() {
  return (
    <div className="relative min-h-screen">
      <Atmosphere />
      <div className="relative mx-auto flex max-w-[1600px] gap-5 px-4 py-6">
        <div className="hidden w-[252px] shrink-0 rounded-3xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-4 lg:block">
          <div className="skeleton h-9 w-32 rounded-xl" />
          <div className="mt-6 space-y-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="skeleton h-9 rounded-xl" />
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
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function AdminConsole() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [module, setModule] = useState<AdminModule>('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async (soft = false) => {
      if (soft) setRefreshing(true);
      try {
        const response = await fetch('/api/admin/data', { cache: 'no-store' });
        if (response.status === 401 || response.status === 403) {
          router.replace('/admin/login');
          return;
        }
        const payload = (await response.json().catch(() => null)) as AdminData | null;
        if (!response.ok || !payload?.ok) {
          setError(payload ? 'Could not load admin data.' : 'Network error.');
          return;
        }
        setData(payload);
        setError('');
      } catch {
        setError('Network error while loading the admin console.');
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

  const badges = useMemo<Partial<Record<AdminModule, number>>>(
    () =>
      data
        ? {
            moderation: data.stats.pendingListings,
            duplicates: data.stats.pendingDuplicates + data.stats.pendingReviews,
            businesses: data.stats.pendingBusinesses,
            verification: data.stats.pendingVerifications,
          }
        : {},
    [data],
  );

  async function signOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  }

  function navigate(next: AdminModule) {
    setModule(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loading) return <AdminSkeleton />;

  if (!data) {
    return (
      <div className="relative flex min-h-screen items-center justify-center px-4">
        <Atmosphere />
        <div className="panel relative w-full max-w-md p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-rose)]/12 text-[var(--nova-rose)]">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="mt-3 font-display text-lg font-semibold text-[var(--nova-text)]">
            Admin console unavailable
          </h1>
          <p className="mt-1 text-[0.78rem] text-[var(--nova-muted)]">
            {error || 'You may not have administrator access.'}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => load()} className="btn btn-signal text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
            <Link href="/admin/login" className="btn btn-ghost text-xs">
              Admin sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const alerts =
    data.stats.pendingListings +
    data.stats.pendingReviews +
    data.stats.pendingBusinesses +
    data.stats.pendingVerifications;
  return (
    <div className="relative min-h-screen">
      <Atmosphere />

      <div className="relative mx-auto flex max-w-[1600px] gap-5 px-3 pb-24 pt-4 sm:px-5 lg:pb-8 lg:pt-6">
        {/* â”€â”€ Rail â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[256px] shrink-0 flex-col overflow-y-auto rounded-3xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-3.5 backdrop-blur-xl lg:flex">
          <Link href="/" className="inline-block px-1.5 py-2 transition-transform hover:scale-105">
            <img src="/logo.png" alt="ERNEXIA" className="h-9 w-auto object-contain" />
          </Link>

          <div className="mt-3 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
            <p className="inline-flex items-center gap-1 text-[0.54rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
              <ShieldCheck className="h-3 w-3 text-[var(--nova-lime)]" />
              Verified administrator
            </p>
            <p className="mt-1 truncate text-[0.7rem] font-semibold text-[var(--nova-text)]">
              {data.admin.fullName}
            </p>
            <p className="truncate text-[0.56rem] text-[var(--nova-faint)]">{data.admin.email}</p>
          </div>

          <nav className="mt-3 space-y-3" aria-label="Admin modules">
            {GROUPS.map((group) => (
              <div key={group}>
                <p className="px-2 text-[0.5rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                  {group}
                </p>
                <div className="mt-1 space-y-0.5">
                  {MODULES.filter((entry) => entry.group === group).map((entry) => {
                    const active = module === entry.id;
                    const badge = badges[entry.id];
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => navigate(entry.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[0.72rem] font-semibold transition-colors ${
                          active
                            ? 'bg-[linear-gradient(100deg,rgba(255,111,145,0.14),rgba(63,224,255,0.09))] text-[var(--nova-text)] ring-1 ring-[var(--nova-rose)]/25'
                            : 'text-[var(--nova-muted)] hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-text)]'
                        }`}
                      >
                        <entry.icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            active ? 'text-[var(--nova-rose)]' : 'text-[var(--nova-faint)]'
                          }`}
                        />
                        <span className="flex-1">{entry.label}</span>
                        {badge ? (
                          <span className="rounded-full bg-[var(--nova-rose)]/15 px-1.5 py-0.5 text-[0.52rem] font-bold text-[var(--nova-rose)]">
                            {badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-auto space-y-1 pt-4">
            <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
              <p className="text-[0.52rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                Live snapshot
              </p>
              <p className="mt-1 text-[0.62rem] leading-relaxed text-[var(--nova-muted)]">
                {data.stats.totalBusinesses} businesses · {data.stats.totalSellers} sellers
              </p>
              <p className="text-[0.56rem] text-[var(--nova-faint)]">
                Generated {new Date(data.generatedAt).toLocaleTimeString('en-GB')}
              </p>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-[0.68rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-text)]"
            >
              <Compass className="h-3.5 w-3.5" />
              Public site
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[0.68rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-rose)]/10 hover:text-[var(--nova-rose)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              End session
            </button>
          </div>
        </aside>

        {/* â”€â”€ Main â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="min-w-0 flex-1">
          <header className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel)] px-3 py-2.5 backdrop-blur-xl sm:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="lg:hidden">
                <Link href="/" aria-label="ERNEXIA home">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#FF6F91,#B06BFF_55%,#3FE0FF)]">
                    <ShieldCheck className="h-4 w-4 text-[#10031a]" />
                  </span>
                </Link>
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                  {MODULES.find((entry) => entry.id === module)?.label}
                </p>
                <p className="truncate text-[0.54rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  {alerts > 0 ? `${alerts} items need attention` : 'All queues clear'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {refreshing ? (
                <span className="hidden items-center gap-1 text-[0.58rem] font-semibold text-[var(--nova-faint)] sm:inline-flex">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Syncing
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => load(true)}
                className="rounded-xl border border-[var(--nova-line)] p-2 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                aria-label="Refresh admin data"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <ThemeToggle />
              <span className="hidden items-center gap-1 rounded-xl border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/8 px-2.5 py-2 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-lime)] sm:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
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

          {module === 'overview' ? (
            <AdminOverview data={data} onNavigate={navigate} />
          ) : null}
          {module === 'businesses' ? (
            <AdminBusinesses data={data} onRefresh={() => load(true)} />
          ) : null}
          {module === 'moderation' ? (
            <AdminModeration data={data} onRefresh={() => load(true)} />
          ) : null}
          {module === 'duplicates' ? (
            <AdminDuplicates data={data} onRefresh={() => load(true)} />
          ) : null}
          {module === 'verification' ? (
            <AdminVerification data={data} onRefresh={() => load(true)} />
          ) : null}
          {module === 'plans' ? <AdminPlans data={data} onRefresh={() => load(true)} /> : null}
          {module === 'payments' ? <AdminPayments data={data} /> : null}
          {module === 'advertising' ? (
            <AdminAdvertising data={data} onRefresh={() => load(true)} />
          ) : null}
          {module === 'geography' ? <AdminGeography data={data} /> : null}
          {module === 'audit' ? <AdminAudit data={data} /> : null}
          {module === 'settings' ? <AdminSettings data={data} onRefresh={() => load(true)} /> : null}
        </div>
      </div>

      {/* â”€â”€ Mobile dock â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Admin mobile navigation"
      >
        {MODULES.filter((entry) =>
          ['overview', 'businesses', 'moderation', 'payments', 'settings'].includes(entry.id),
        ).map((entry) => {
          const active = module === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => navigate(entry.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[0.5rem] font-bold uppercase tracking-[0.04em] ${
                active ? 'text-[var(--nova-rose)]' : 'text-[var(--nova-faint)]'
              }`}
            >
              <entry.icon className="h-4 w-4" />
              {entry.label.slice(0, 7)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

