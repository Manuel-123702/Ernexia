'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ExternalLink,
  Eye,
  Package,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog, EmptyState, StatusPill } from '@/components/nova/dashboard/primitives';
import { formatDate, formatXAF, formatNumber, relativeTime } from '@/lib/format';
import type {
  AdminData,
  AdminDuplicateReview,
  AdminListing,
  AdminProduct,
  AdminService,
} from '@/components/nova/admin/types';

function priceOf(listing: AdminListing): string {
  const value = 'price' in listing ? listing.price : listing.startingPrice;
  return formatXAF(value as string | number | null | undefined);
}

export function AdminModeration({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [kind, setKind] = useState<'product' | 'service'>('product');
  const [queueOnly, setQueueOnly] = useState(true);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminListing | null>(null);

  const source: AdminListing[] =
    kind === 'product' ? data.products : data.services;

  const pendingCount =
    kind === 'product'
      ? data.moderationQueue.products.length
      : data.moderationQueue.services.length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return source.filter((listing) => {
      if (queueOnly && listing.moderationStatus !== 'PENDING_REVIEW') return false;
      if (!needle) return true;
      return (
        listing.title.toLowerCase().includes(needle) ||
        listing.business.name.toLowerCase().includes(needle)
      );
    });
  }, [source, queueOnly, query]);

  async function act(listing: AdminListing, action: string, message: string) {
    setBusy(`${listing.id}:${action}`);
    try {
      const response = await fetch('/api/admin/listing-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId: listing.id, kind, action }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Moderation action failed.');
        return;
      }
      toast.success(message);
      await onRefresh();
    } catch {
      toast.error('Network error while applying moderation action.');
    } finally {
      setBusy(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Content moderation
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            {formatNumber(data.stats.pendingListings)} listings awaiting review
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Approve to publish, reject to return to the seller as a draft, or archive without
            deleting. Edited listings re-enter this queue automatically.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--nova-line)] p-0.5">
          <button
            type="button"
            onClick={() => setKind('product')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
              kind === 'product'
                ? 'bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                : 'text-[var(--nova-faint)]'
            }`}
          >
            <Package className="h-3 w-3" />
            Products ({data.moderationQueue.products.length})
          </button>
          <button
            type="button"
            onClick={() => setKind('service')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
              kind === 'service'
                ? 'bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]'
                : 'text-[var(--nova-faint)]'
            }`}
          >
            <Wrench className="h-3 w-3" />
            Services ({data.moderationQueue.services.length})
          </button>
        </div>
      </div>

      <div className="panel flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setQueueOnly(true)}
            className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
              queueOnly
                ? 'bg-[var(--nova-rose)]/12 text-[var(--nova-rose)]'
                : 'text-[var(--nova-faint)]'
            }`}
          >
            Queue only ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setQueueOnly(false)}
            className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
              !queueOnly
                ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                : 'text-[var(--nova-faint)]'
            }`}
          >
            All {kind}s ({source.length})
          </button>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${kind}s or businesses…`}
            aria-label={`Search ${kind}s`}
            className="field pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title={queueOnly ? 'Queue clear' : 'No listings found'}
          message={
            queueOnly
              ? 'Every submitted listing has been reviewed. New submissions will appear here.'
              : 'Adjust your search or switch listing type.'
          }
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="divide-y divide-[var(--nova-line)]">
            {filtered.map((listing) => (
              <div key={listing.id} className="px-4 py-3 transition-colors hover:bg-[var(--nova-panel-2)]">
                <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-[0.8rem] font-semibold text-[var(--nova-text)]">
                        {listing.title}
                      </p>
                      <StatusPill status={listing.status} />
                      {listing.moderationStatus === 'PENDING_REVIEW' ? (
                        <span className="chip chip-solar text-[0.52rem]">In review</span>
                      ) : null}
                      {listing.moderationStatus === 'REJECTED' ? (
                        <span className="chip chip-rose text-[0.52rem]">Rejected</span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[0.68rem] text-[var(--nova-muted)]">
                      {listing.description || 'No description'}
                    </p>
                    <p className="mt-0.5 text-[0.58rem] text-[var(--nova-faint)]">
                      <Link
                        href={`/business/${listing.business.slug}`}
                        target="_blank"
                        className="text-[var(--nova-cyan)]"
                      >
                        {listing.business.name}
                        <ExternalLink className="ml-0.5 inline h-2.5 w-2.5" />
                      </Link>
                      {' · '}
                      {priceOf(listing)} · submitted {relativeTime(listing.createdAt)} · edited{' '}
                      {relativeTime(listing.updatedAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1">
                    {listing.moderationStatus === 'PENDING_REVIEW' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => act(listing, 'APPROVE', 'Listing approved and published')}
                          disabled={busy !== null}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/10 px-2 py-1 text-[0.6rem] font-bold text-[var(--nova-lime)] disabled:opacity-40"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => act(listing, 'REJECT', 'Listing rejected and returned to draft')}
                          disabled={busy !== null}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 px-2 py-1 text-[0.6rem] font-bold text-[var(--nova-rose)] disabled:opacity-40"
                        >
                          <XCircle className="h-3 w-3" />
                          Reject
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => act(listing, 'REVIEW', 'Listing returned to review queue')}
                        disabled={busy !== null}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--nova-solar)]/30 bg-[var(--nova-solar)]/10 px-2 py-1 text-[0.6rem] font-bold text-[var(--nova-solar)] disabled:opacity-40"
                      >
                        <Eye className="h-3 w-3" />
                        Review
                      </button>
                    )}
                    {listing.status === 'ARCHIVED' ? (
                      <button
                        type="button"
                        onClick={() => act(listing, 'RESTORE', 'Listing restored')}
                        disabled={busy !== null}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--nova-line-strong)] px-2 py-1 text-[0.6rem] font-bold text-[var(--nova-muted)] disabled:opacity-40"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => act(listing, 'ARCHIVE', 'Listing archived')}
                        disabled={busy !== null}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--nova-line-strong)] px-2 py-1 text-[0.6rem] font-bold text-[var(--nova-muted)] disabled:opacity-40"
                      >
                        <Archive className="h-3 w-3" />
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(listing)}
                      disabled={busy !== null}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)] disabled:opacity-40"
                      aria-label={`Delete ${listing.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this listing permanently?"
        message={`'${deleteTarget?.title}' will be removed from the database. Prefer archive unless the content violates policy.`}
        confirmLabel="Delete permanently"
        busy={busy !== null}
        onConfirm={() => deleteTarget && act(deleteTarget, 'DELETE', 'Listing deleted')}
      />
    </div>
  );
}

export function AdminDuplicates({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const reviewsByBusiness = useMemo(() => {
    const map = new Map<string, AdminDuplicateReview[]>();
    data.duplicateReviews.forEach((review) => {
      const list = map.get(review.businessId) ?? [];
      list.push(review);
      map.set(review.businessId, list);
    });
    return map;
  }, [data.duplicateReviews]);

  async function act(businessId: string, action: string, message: string) {
    setBusy(`${businessId}:${action}`);
    try {
      const response = await fetch('/api/admin/business-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, action }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Action failed.');
        return;
      }
      toast.success(message);
      await onRefresh();
    } catch {
      toast.error('Network error while resolving duplicate.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <AlertTriangle className="h-3.5 w-3.5 text-[var(--nova-rose)]" />
          Duplicate intelligence
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          {data.duplicateQueue.length} business signals · {data.duplicateReviews.length} open
          records
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Signals are raised when name, city and WhatsApp similarity cross the review threshold.
          They are never auto-deleted. Approving clears the flag; dismissing keeps the business and
          records the decision.
        </p>
      </div>

      {data.duplicateQueue.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="No duplicate signals"
          message="New registrations are checked automatically and will appear here when similarity is high."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.duplicateQueue.map((business) => {
            const reviews = reviewsByBusiness.get(business.id) ?? [];
            const confidence = Math.max(
              0,
              ...reviews.map((review) => Math.round(review.confidenceScore * 100)),
            );
            return (
              <div key={business.id} className="panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-semibold text-[var(--nova-text)]">
                      {business.name}
                    </p>
                    <p className="truncate text-[0.62rem] text-[var(--nova-faint)]">
                      {business.city} · {business.owner.email}
                    </p>
                  </div>
                  {confidence > 0 ? (
                    <span className="chip chip-rose shrink-0 text-[0.54rem]">
                      {confidence}% match
                    </span>
                  ) : (
                    <span className="chip chip-solar shrink-0 text-[0.54rem]">
                      {business.status.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>

                <p className="mt-2 line-clamp-2 text-[0.7rem] leading-snug text-[var(--nova-muted)]">
                  {business.description || 'No description'}
                </p>

                <div className="mt-2 rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
                  <p className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                    Matching signals
                  </p>
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <p key={review.id} className="mt-1 text-[0.64rem] text-[var(--nova-muted)]">
                        {review.duplicateSignals} · {formatDate(review.createdAt)}
                      </p>
                    ))
                  ) : (
                    <p className="mt-1 text-[0.64rem] text-[var(--nova-muted)]">
                      {business.duplicateReason || 'Flagged during registration review.'}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => act(business.id, 'APPROVE', 'Duplicate flag cleared and business approved')}
                    disabled={busy !== null}
                    className="btn btn-signal text-[0.64rem]"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Legitimate — approve
                  </button>
                  <button
                    type="button"
                    onClick={() => act(business.id, 'DISMISS_DUPLICATE', 'Duplicate signal dismissed')}
                    disabled={busy !== null}
                    className="btn btn-ghost text-[0.64rem]"
                  >
                    <XCircle className="h-3 w-3" />
                    Dismiss signal
                  </button>
                  <button
                    type="button"
                    onClick={() => act(business.id, 'SUSPEND', 'Business suspended pending investigation')}
                    disabled={busy !== null}
                    className="btn btn-ghost text-[0.64rem]"
                  >
                    <ShieldAlert className="h-3 w-3 text-[var(--nova-rose)]" />
                    Suspend
                  </button>
                  <Link
                    href={`/business/${business.slug}`}
                    target="_blank"
                    className="btn btn-ghost text-[0.64rem]"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Inspect
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="panel overflow-hidden">
        <div className="border-b border-[var(--nova-line)] p-4">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Open duplicate records
          </p>
          <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
            Review ledger
          </h2>
        </div>
        {data.duplicateReviews.length === 0 ? (
          <p className="p-5 text-center text-[0.74rem] text-[var(--nova-muted)]">
            No open duplicate records.
          </p>
        ) : (
          <div className="divide-y divide-[var(--nova-line)]">
            {data.duplicateReviews.map((review) => (
              <div key={review.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                    {review.business?.name ?? review.businessId}
                  </p>
                  <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">
                    {review.duplicateSignals} · raised {relativeTime(review.createdAt)}
                  </p>
                </div>
                <span className="chip chip-rose shrink-0 text-[0.52rem]">
                  {Math.round(review.confidenceScore * 100)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
