'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Filter,
  Globe2,
  KeyRound,
  MapPin,
  Search,
  Settings2,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, StatusPill } from '@/components/nova/dashboard/primitives';
import { categoryMeta } from '@/lib/constants/categories';
import { CAMEROON_REGIONS } from '@/lib/cameroon-geography';
import { formatNumber, relativeTime } from '@/lib/format';
import type { AdminData, AdminSetting } from '@/components/nova/admin/types';

/* ─────────────────────────────────────────────────────────────────────────────
   Geography
   ───────────────────────────────────────────────────────────────────────────── */

export function AdminGeography({ data }: { data: AdminData }) {
  const maxRegion = Math.max(1, ...data.geography.regions.map((entry) => entry.count));
  const maxCity = Math.max(1, ...data.geography.cities.map((entry) => entry.count));
  const covered = new Set(data.geography.regions.map((entry) => entry.region));
  const uncovered = CAMEROON_REGIONS.filter((region) => !covered.has(region));

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <Globe2 className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
          National coverage
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          Cameroon distribution
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          ERNEXIA is nationwide from day one. These figures show where sellers have registered so
          far, not where the platform is allowed to operate.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Businesses by region
          </p>
          <div className="mt-3 space-y-2">
            {data.geography.regions.map((entry) => (
              <div key={entry.region}>
                <div className="flex items-center justify-between text-[0.68rem]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--nova-text)]">
                    <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                    {entry.region}
                  </span>
                  <span className="text-[var(--nova-faint)]">{entry.count}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--nova-line)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(2, (entry.count / maxRegion) * 100)}%`,
                      background: 'linear-gradient(90deg,#FF9A1F,#B06BFF)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Top cities
          </p>
          <div className="mt-3 max-h-[26rem] space-y-1.5 overflow-y-auto pr-1">
            {data.geography.cities.map((entry) => (
              <div
                key={entry.city}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-2.5 py-1.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.68rem] font-semibold text-[var(--nova-text)]">
                    {entry.city}
                  </p>
                  <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-[var(--nova-line)]">
                    <div
                      className="h-full rounded-full bg-[var(--nova-cyan)]"
                      style={{ width: `${Math.max(3, (entry.count / maxCity) * 100)}%` }}
                    />
                  </div>
                </div>
                <span className="text-[0.62rem] font-bold text-[var(--nova-faint)]">
                  {entry.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-5">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Sector distribution
          </p>
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {[...data.categories]
              .sort((a, b) => b.count - a.count)
              .map((entry) => {
                const meta = categoryMeta(entry.slug);
                return (
                  <div
                    key={entry.slug}
                    className="flex items-center justify-between rounded-lg border border-[var(--nova-line)] px-2.5 py-1.5 text-[0.66rem]"
                  >
                    <span className="truncate font-semibold text-[var(--nova-text)]">
                      {meta.label}
                    </span>
                    <span className="text-[var(--nova-faint)]">{entry.count}</span>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="panel p-5">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Regions with no sellers yet
          </p>
          <p className="mt-1 text-[0.66rem] leading-relaxed text-[var(--nova-muted)]">
            Open for registration at all times. No activation gate exists.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {uncovered.length === 0 ? (
              <span className="chip chip-lime">
                <CheckCircle2 className="h-3 w-3" />
                All ten regions covered
              </span>
            ) : (
              uncovered.map((region) => (
                <span
                  key={region}
                  className="rounded-full border border-[var(--nova-line-strong)] px-2 py-0.5 text-[0.6rem] font-semibold text-[var(--nova-faint)]"
                >
                  {region}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Audit
   ───────────────────────────────────────────────────────────────────────────── */

export function AdminAudit({ data }: { data: AdminData }) {
  const [query, setQuery] = useState('');
  const [actor, setActor] = useState('ALL');

  const actors = useMemo(
    () => ['ALL', ...Array.from(new Set(data.auditLogs.map((log) => log.actorEmail)))],
    [data.auditLogs],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.auditLogs.filter((log) => {
      if (actor !== 'ALL' && log.actorEmail !== actor) return false;
      if (!needle) return true;
      return (
        log.action.toLowerCase().includes(needle) ||
        (log.metadata ?? '').toLowerCase().includes(needle) ||
        log.actorEmail.toLowerCase().includes(needle)
      );
    });
  }, [data.auditLogs, query, actor]);

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <Terminal className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
          Accountability
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          Audit trail
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Every privileged mutation writes an immutable entry with actor, target and context. The
          most recent {data.auditLogs.length} entries are shown.
        </p>
      </div>

      <div className="panel flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search action, metadata or actor…"
            aria-label="Search audit log"
            className="field pl-9 text-xs"
          />
        </div>
        <input
          list="admin-actor-list"
          value={actor === 'ALL' ? 'All actors' : actor}
          onChange={(event) => {
            const val = event.target.value;
            if (!val || val.toLowerCase() === 'all actors') {
              setActor('ALL');
            } else {
              setActor(val);
            }
          }}
          placeholder="Filter by actor"
          aria-label="Filter by actor"
          className="field w-28 py-2 text-[0.68rem]"
        />
        <datalist id="admin-actor-list">
          {actors.map((entry) => (
            <option key={entry} value={entry === 'ALL' ? 'All actors' : entry} />
          ))}
        </datalist>
        <span className="inline-flex items-center gap-1.5 text-[0.6rem] text-[var(--nova-faint)]">
          <Filter className="h-3 w-3" />
          {filtered.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Terminal className="h-6 w-6" />}
          title="Nothing recorded yet"
          message="Administrative and seller actions will appear here as they happen."
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="divide-y divide-[var(--nova-line)]">
            {filtered.map((log) => (
              <div key={log.id} className="flex items-start gap-3 px-4 py-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--nova-blue)]/10 text-[var(--nova-cyan)]">
                  <Activity className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.7rem] font-semibold text-[var(--nova-text)]">
                    {log.action.replace(/_/g, ' ').toLowerCase()}
                  </p>
                  <p className="line-clamp-2 text-[0.62rem] leading-snug text-[var(--nova-muted)]">
                    {log.metadata || 'No additional context.'}
                  </p>
                  <p className="text-[0.54rem] text-[var(--nova-faint)]">
                    {log.actorEmail} · {log.targetType ?? 'SYSTEM'} · {relativeTime(log.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Settings
   ───────────────────────────────────────────────────────────────────────────── */

export function AdminSettings({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(data.settings.map((setting) => [setting.key, setting.value])),
  );
  const [busyGroup, setBusyGroup] = useState<string | null>(null);

  const groups = useMemo(() => {
    const map = new Map<string, AdminSetting[]>();
    data.settings.forEach((setting) => {
      const list = map.get(setting.group) ?? [];
      list.push(setting);
      map.set(setting.group, list);
    });
    return [...map.entries()];
  }, [data.settings]);

  async function save(group: string, settings: AdminSetting[]) {
    setBusyGroup(group);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: settings.map((setting) => ({
            key: setting.key,
            value: values[setting.key] ?? setting.value,
          })),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not save settings.');
        return;
      }
      toast.success(`${group} settings saved`);
      await onRefresh();
    } catch {
      toast.error('Network error while saving settings.');
    } finally {
      setBusyGroup(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <Settings2 className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
          Platform configuration
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          Settings &amp; operations
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Operational switches are database-backed and audited. Only the keys below can be written —
          unknown configuration is rejected.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map(([group, settings]) => (
          <div key={group} className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                {group}
              </p>
              <span className="chip chip-cyan">
                <KeyRound className="h-3 w-3" />
                {settings.length} keys
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {settings.map((setting) => (
                <div key={setting.key}>
                  <label htmlFor={`setting-${setting.key}`} className="field-label">
                    {setting.label}
                  </label>
                  {setting.type === 'boolean' ? (
                    <div>
                      <input
                        id={`setting-${setting.key}`}
                        list={`setting-bool-list-${setting.key}`}
                        value={
                          (values[setting.key] ?? setting.value) === 'true'
                            ? 'Enabled'
                            : 'Disabled'
                        }
                        onChange={(event) => {
                          const val = event.target.value.toLowerCase();
                          setValues({
                            ...values,
                            [setting.key]: val.includes('enable') || val === 'true' ? 'true' : 'false',
                          });
                        }}
                        placeholder="Select or type status"
                        className="field"
                      />
                      <datalist id={`setting-bool-list-${setting.key}`}>
                        <option value="Enabled" />
                        <option value="Disabled" />
                      </datalist>
                    </div>
                  ) : setting.type === 'textarea' ? (
                    <textarea
                      id={`setting-${setting.key}`}
                      value={values[setting.key] ?? setting.value}
                      onChange={(event) =>
                        setValues({ ...values, [setting.key]: event.target.value })
                      }
                      rows={2}
                      className="field resize-y"
                    />
                  ) : (
                    <input
                      id={`setting-${setting.key}`}
                      type={setting.type === 'number' ? 'number' : 'text'}
                      value={values[setting.key] ?? setting.value}
                      onChange={(event) =>
                        setValues({ ...values, [setting.key]: event.target.value })
                      }
                      className="field"
                    />
                  )}
                  <p className="mt-1 text-[0.58rem] leading-snug text-[var(--nova-faint)]">
                    {setting.description}
                    {setting.updatedAt ? ` · updated ${relativeTime(setting.updatedAt)}` : ' · default'}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => save(group, settings)}
              disabled={busyGroup !== null}
              className="btn btn-signal mt-4 w-full text-xs"
            >
              {busyGroup === group ? (
                'Saving…'
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Save {group.toLowerCase()}
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--nova-solar)]/25 bg-[var(--nova-solar)]/8 p-3 text-[0.66rem] leading-relaxed text-[var(--nova-muted)]">
        <StatusPill status="AWAITING_PAYMENT" />
        <p>
          Payment sandbox shortcuts must be disabled in production once live MTN MoMo / Orange Money
          credentials are configured. No plan or campaign is ever activated without a verified
          provider webhook.
        </p>
      </div>

      <p className="inline-flex items-center gap-1.5 text-[0.58rem] text-[var(--nova-faint)]">
        <MapPin className="h-3 w-3" />
        {formatNumber(data.stats.totalBusinesses)} businesses across {data.geography.regions.length}{' '}
        recorded regions.
      </p>
    </div>
  );
}
