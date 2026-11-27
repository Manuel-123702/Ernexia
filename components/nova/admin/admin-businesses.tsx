'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  Filter,
  MapPin,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, Modal, StatusPill } from '@/components/nova/dashboard/primitives';
import { CATEGORY_META, categoryMeta } from '@/lib/constants/categories';
import { CAMEROON_REGIONS } from '@/lib/cameroon-geography';
import { formatDate, formatNumber } from '@/lib/format';
import type { AdminBusiness, AdminData } from '@/components/nova/admin/types';

const STATUS_FILTERS = ['ALL', 'ACTIVE', 'PENDING_REVIEW', 'SUSPENDED'] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

export function AdminBusinesses({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [region, setRegion] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [selected, setSelected] = useState<AdminBusiness | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.businesses.filter((business) => {
      if (status !== 'ALL' && business.status !== status) return false;
      if (region !== 'ALL' && (business.region ?? '') !== region) return false;
      if (category !== 'ALL' && business.categorySlug !== category) return false;
      if (!needle) return true;
      return (
        business.name.toLowerCase().includes(needle) ||
        business.city.toLowerCase().includes(needle) ||
        business.owner.email.toLowerCase().includes(needle) ||
        business.whatsappNumber.includes(needle)
      );
    });
  }, [data.businesses, query, status, region, category]);

  async function act(business: AdminBusiness, action: string, successMessage: string) {
    setBusy(`${business.id}:${action}`);
    try {
      const response = await fetch('/api/admin/business-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id, action }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Action failed.');
        return;
      }
      toast.success(successMessage);
      if (selected?.id === business.id) setSelected(null);
      await onRefresh();
    } catch {
      toast.error('Network error while applying action.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Building2 className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Directory administration
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            {formatNumber(data.businesses.length)} businesses
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Verify, feature, suspend or reinstate any business. Every action is written to the
            audit trail with your administrator identity.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2 text-center">
            <p className="font-display text-base font-semibold text-[var(--nova-lime)]">
              {data.stats.activeBusinesses}
            </p>
            <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
              Active
            </p>
          </div>
          <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2 text-center">
            <p className="font-display text-base font-semibold text-[var(--nova-solar)]">
              {data.stats.pendingBusinesses}
            </p>
            <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
              Pending
            </p>
          </div>
          <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2 text-center">
            <p className="font-display text-base font-semibold text-[var(--nova-rose)]">
              {data.stats.suspendedBusinesses}
            </p>
            <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
              Suspended
            </p>
          </div>
        </div>
      </div>

      <div className="panel space-y-3 p-4">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search business, city, owner email or WhatsApp…"
              aria-label="Search businesses"
              className="field pl-9 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              list="admin-status-filters"
              value={status === 'ALL' ? 'All statuses' : status.replace(/_/g, ' ')}
              onChange={(event) => {
                const val = event.target.value.toUpperCase().replace(/\s+/g, '_');
                if (STATUS_FILTERS.includes(val as StatusFilter)) {
                  setStatus(val as StatusFilter);
                } else if (!event.target.value || event.target.value.toLowerCase().includes('all')) {
                  setStatus('ALL');
                }
              }}
              placeholder="Status"
              aria-label="Filter by status"
              className="field w-28 py-2 text-[0.68rem]"
            />
            <datalist id="admin-status-filters">
              {STATUS_FILTERS.map((option) => (
                <option
                  key={option}
                  value={option === 'ALL' ? 'All statuses' : option.replace(/_/g, ' ')}
                />
              ))}
            </datalist>

            <input
              list="admin-region-filters"
              value={region === 'ALL' ? 'All regions' : region}
              onChange={(event) => {
                const val = event.target.value;
                if (!val || val.toLowerCase() === 'all regions') {
                  setRegion('ALL');
                } else {
                  setRegion(val);
                }
              }}
              placeholder="Region"
              aria-label="Filter by region"
              className="field w-28 py-2 text-[0.68rem]"
            />
            <datalist id="admin-region-filters">
              <option value="All regions" />
              {CAMEROON_REGIONS.map((entry) => (
                <option key={entry} value={entry} />
              ))}
            </datalist>

            <input
              list="admin-category-filters"
              value={
                category === 'ALL'
                  ? 'All categories'
                  : CATEGORY_META.find((c) => c.slug === category)?.label ?? category
              }
              onChange={(event) => {
                const val = event.target.value;
                if (!val || val.toLowerCase() === 'all categories') {
                  setCategory('ALL');
                } else {
                  const match = CATEGORY_META.find(
                    (c) => c.label.toLowerCase() === val.toLowerCase() || c.slug === val,
                  );
                  setCategory(match ? match.slug : val);
                }
              }}
              placeholder="Category"
              aria-label="Filter by category"
              className="field w-32 py-2 text-[0.68rem]"
            />
            <datalist id="admin-category-filters">
              <option value="All categories" />
              {CATEGORY_META.map((entry) => (
                <option key={entry.slug} value={entry.label} />
              ))}
            </datalist>
          </div>
        </div>
        <p className="inline-flex items-center gap-1.5 text-[0.6rem] text-[var(--nova-faint)]">
          <Filter className="h-3 w-3" />
          Showing {filtered.length} of {data.businesses.length}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No businesses match"
          message="Adjust the search or filters to find a business."
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="hidden grid-cols-[1.6fr_1fr_0.9fr_0.8fr_11rem] items-center gap-3 border-b border-[var(--nova-line)] px-4 py-2.5 text-[0.52rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] xl:grid">
            <span>Business</span>
            <span>Owner</span>
            <span>Coverage</span>
            <span>State</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-[var(--nova-line)]">
            {filtered.map((business) => {
              const meta = categoryMeta(business.categorySlug);
              return (
                <div
                  key={business.id}
                  className="grid grid-cols-1 items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--nova-panel-2)] xl:grid-cols-[1.6fr_1fr_0.9fr_0.8fr_11rem]"
                >
                  <button
                    type="button"
                    onClick={() => setSelected(business)}
                    className="min-w-0 text-left"
                  >
                    <p className="truncate text-[0.78rem] font-semibold text-[var(--nova-text)]">
                      {business.name}
                    </p>
                    <p className="truncate text-[0.6rem] text-[var(--nova-faint)]">
                      {meta.label} · joined {formatDate(business.createdAt)}
                    </p>
                  </button>

                  <div className="min-w-0">
                    <p className="truncate text-[0.68rem] font-semibold text-[var(--nova-text-soft)]">
                      {business.owner.fullName}
                    </p>
                    <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">
                      {business.owner.email}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1 text-[0.66rem] text-[var(--nova-muted)]">
                      <MapPin className="h-3 w-3 text-[var(--nova-solar)]" />
                      {business.city}
                    </p>
                    <p className="truncate text-[0.56rem] text-[var(--nova-faint)]">
                      {business.region ?? 'Region unset'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <StatusPill status={business.status} />
                    {business.verifiedBadge ? (
                      <BadgeCheck className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                    ) : null}
                    {business.isFeatured ? (
                      <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
                    ) : null}
                    {business.possibleDuplicate ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-[var(--nova-rose)]" />
                    ) : null}
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    {business.status === 'SUSPENDED' ? (
                      <ActionButton
                        label="Reinstate"
                        icon={<PlayCircle className="h-3.5 w-3.5" />}
                        tone="lime"
                        busy={busy === `${business.id}:REINSTATE`}
                        onClick={() => act(business, 'REINSTATE', 'Business reinstated')}
                      />
                    ) : (
                      <ActionButton
                        label="Suspend"
                        icon={<PauseCircle className="h-3.5 w-3.5" />}
                        tone="rose"
                        busy={busy === `${business.id}:SUSPEND`}
                        onClick={() => act(business, 'SUSPEND', 'Business suspended')}
                      />
                    )}
                    <ActionButton
                      label={business.verifiedBadge ? 'Remove verification' : 'Verify'}
                      icon={<BadgeCheck className="h-3.5 w-3.5" />}
                      tone="cyan"
                      busy={
                        busy ===
                        `${business.id}:${business.verifiedBadge ? 'UNVERIFY' : 'VERIFY'}`
                      }
                      onClick={() =>
                        act(
                          business,
                          business.verifiedBadge ? 'UNVERIFY' : 'VERIFY',
                          business.verifiedBadge ? 'Verification removed' : 'Business verified',
                        )
                      }
                    />
                    <ActionButton
                      label={business.isFeatured ? 'Remove feature' : 'Feature'}
                      icon={<Star className="h-3.5 w-3.5" />}
                      tone="solar"
                      busy={
                        busy === `${business.id}:${business.isFeatured ? 'UNFEATURE' : 'FEATURE'}`
                      }
                      onClick={() =>
                        act(
                          business,
                          business.isFeatured ? 'UNFEATURE' : 'FEATURE',
                          business.isFeatured ? 'Feature removed' : 'Business featured',
                        )
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Business'}
        description={
          selected
            ? `${categoryMeta(selected.categorySlug).label} · ${selected.city}${
                selected.region ? `, ${selected.region}` : ''
              }`
            : undefined
        }
        size="lg"
        footer={
          selected ? (
            <>
              <Link
                href={`/business/${selected.slug}`}
                className="btn btn-ghost text-xs"
                target="_blank"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public page
              </Link>
              {selected.possibleDuplicate ? (
                <button
                  type="button"
                  onClick={() => act(selected, 'DISMISS_DUPLICATE', 'Duplicate signal dismissed')}
                  className="btn btn-ghost text-xs"
                  disabled={busy !== null}
                >
                  <X className="h-3.5 w-3.5" />
                  Dismiss duplicate
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => act(selected, 'APPROVE', 'Business approved and activated')}
                className="btn btn-signal text-xs"
                disabled={busy !== null}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve &amp; activate
              </button>
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill status={selected.status} />
              {selected.verifiedBadge ? (
                <span className="chip chip-cyan">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
              ) : null}
              {selected.isFeatured ? (
                <span className="chip chip-solar">
                  <Sparkles className="h-3 w-3" /> Featured
                </span>
              ) : null}
              {selected.possibleDuplicate ? (
                <span className="chip chip-rose">
                  <ShieldAlert className="h-3 w-3" /> Duplicate signal
                </span>
              ) : null}
            </div>

            <p className="text-[0.78rem] leading-relaxed text-[var(--nova-muted)]">
              {selected.description || 'No description provided.'}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <Detail label="Owner" value={selected.owner.fullName} sub={selected.owner.email} />
              <Detail label="Owner phone" value={selected.owner.phone || 'Not provided'} />
              <Detail
                label="Location"
                value={[selected.locality, selected.city, selected.region].filter(Boolean).join(', ')}
                sub={selected.address ?? undefined}
              />
              <Detail
                label="Contact"
                value={selected.whatsappNumber}
                sub={[selected.phone, selected.email, selected.website].filter(Boolean).join(' · ')}
              />
              <Detail
                label="Inventory"
                value={`${selected._count.products} products · ${selected._count.services} services`}
                sub={`${selected._count.analyticsEvents} recorded signals`}
              />
              <Detail
                label="Created"
                value={formatDate(selected.createdAt)}
                sub={`Updated ${formatDate(selected.updatedAt)}`}
              />
            </div>

            {selected.duplicateReason ? (
              <div className="rounded-xl border border-[var(--nova-rose)]/25 bg-[var(--nova-rose)]/8 p-3">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-rose)]">
                  Duplicate reason
                </p>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-[var(--nova-muted)]">
                  {selected.duplicateReason}
                </p>
              </div>
            ) : null}

            {selected.sourceUrl ? (
              <p className="text-[0.6rem] text-[var(--nova-faint)]">
                Source:{' '}
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--nova-cyan)] underline"
                >
                  {selected.sourceUrl}
                </a>
                {selected.reviewedOn ? ` · reviewed ${formatDate(selected.reviewedOn)}` : ''}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2 border-t border-[var(--nova-line)] pt-3">
              <a
                href={`https://wa.me/${selected.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#1fbe5b]" />
                WhatsApp owner
              </a>
              <button
                type="button"
                onClick={() =>
                  act(
                    selected,
                    selected.status === 'SUSPENDED' ? 'REINSTATE' : 'SUSPEND',
                    selected.status === 'SUSPENDED' ? 'Business reinstated' : 'Business suspended',
                  )
                }
                className="btn btn-ghost text-xs"
                disabled={busy !== null}
              >
                {selected.status === 'SUSPENDED' ? (
                  <PlayCircle className="h-3.5 w-3.5" />
                ) : (
                  <PauseCircle className="h-3.5 w-3.5" />
                )}
                {selected.status === 'SUSPENDED' ? 'Reinstate' : 'Suspend'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function Detail({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
      <p className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
        {label}
      </p>
      <p className="mt-0.5 text-[0.72rem] font-semibold text-[var(--nova-text)]">{value}</p>
      {sub ? <p className="mt-0.5 truncate text-[0.6rem] text-[var(--nova-faint)]">{sub}</p> : null}
    </div>
  );
}

function ActionButton({
  label,
  icon,
  tone,
  busy,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  tone: 'cyan' | 'lime' | 'rose' | 'solar';
  busy: boolean;
  onClick: () => void;
}) {
  const tones: Record<string, string> = {
    cyan: 'hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]',
    lime: 'hover:border-[var(--nova-lime)] hover:text-[var(--nova-lime)]',
    rose: 'hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]',
    solar: 'hover:border-[var(--nova-solar)] hover:text-[var(--nova-solar)]',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      title={label}
      aria-label={label}
      className={`rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors disabled:opacity-40 ${tones[tone]}`}
    >
      {busy ? <span className="block h-3.5 w-3.5 animate-pulse rounded-full bg-current" /> : icon}
    </button>
  );
}
