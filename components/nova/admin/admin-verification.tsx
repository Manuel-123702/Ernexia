'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileCheck2,
  Mail,
  Phone,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/nova/dashboard/primitives';
import { formatDate, relativeTime } from '@/lib/format';
import type { AdminData } from '@/components/nova/admin/types';

export function AdminVerification({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const requests = data.verification?.requests ?? [];
  const decisions = data.verification?.decisions ?? [];

  const approvedCount = useMemo(
    () => decisions.filter((decision) => decision.status === 'APPROVED').length,
    [decisions],
  );

  async function decide(businessId: string, action: 'APPROVE' | 'REJECT') {
    setBusy(`${businessId}:${action}`);
    try {
      const response = await fetch('/api/admin/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, action, note: notes[businessId] ?? '' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Verification decision failed.');
        return;
      }
      toast.success(
        action === 'APPROVE' ? 'Business verified' : 'Verification request rejected',
      );
      setNotes((current) => {
        const next = { ...current };
        delete next[businessId];
        return next;
      });
      await onRefresh();
    } catch {
      toast.error('Network error while recording the decision.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <BadgeCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
          Seller verification
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          {requests.length} {requests.length === 1 ? 'request' : 'requests'} awaiting review
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Approving sets the verified badge on the public profile and records the decision in the
          audit ledger. Rejecting returns a note to the seller so they can resubmit with better
          evidence.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Awaiting review', value: requests.length, tone: 'var(--nova-solar)' },
          { label: 'Approved (recent)', value: approvedCount, tone: 'var(--nova-lime)' },
          { label: 'Verified businesses', value: data.stats.verifiedBusinesses, tone: 'var(--nova-cyan)' },
        ].map((tile) => (
          <div key={tile.label} className="panel p-4">
            <p className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
              {tile.label}
            </p>
            <p
              className="mt-1.5 font-display text-2xl font-semibold leading-none"
              style={{ color: tile.tone }}
            >
              {tile.value}
            </p>
          </div>
        ))}
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="No verification requests"
          message="Sellers submit requests from their dashboard. New requests appear here for manual review."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {requests.map((request) => {
            const approving = busy === `${request.businessId}:APPROVE`;
            const rejecting = busy === `${request.businessId}:REJECT`;
            return (
              <div key={request.businessId} className="panel flex flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-semibold text-[var(--nova-text)]">
                      {request.name}
                    </p>
                    <p className="truncate text-[0.62rem] text-[var(--nova-faint)]">
                      {request.city}
                      {request.region ? ` · ${request.region}` : ''} · {request.owner.email}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--nova-solar)]/35 bg-[var(--nova-solar)]/10 px-2 py-0.5 text-[0.54rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-solar)]">
                    <Clock3 className="h-2.5 w-2.5" />
                    Pending
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {request.contactPhone ? (
                    <a
                      href={`tel:${request.contactPhone.replace(/\s+/g, '')}`}
                      className="chip chip-solar"
                    >
                      <Phone className="h-3 w-3" />
                      {request.contactPhone}
                    </a>
                  ) : null}
                  {request.contactEmail ? (
                    <a href={`mailto:${request.contactEmail}`} className="chip chip-cyan">
                      <Mail className="h-3 w-3" />
                      {request.contactEmail}
                    </a>
                  ) : null}
                  {request.alreadyVerified ? (
                    <span className="chip chip-lime">
                      <BadgeCheck className="h-3 w-3" />
                      Badge already set
                    </span>
                  ) : null}
                </div>

                <div className="mt-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                  <p className="text-[0.52rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                    Seller's evidence
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[0.7rem] leading-relaxed text-[var(--nova-muted)]">
                    {request.note || 'No note supplied.'}
                  </p>
                  <p className="mt-1.5 text-[0.56rem] text-[var(--nova-faint)]">
                    Requested {request.requestedAt ? relativeTime(request.requestedAt) : '—'}
                  </p>
                </div>

                <input
                  value={notes[request.businessId] ?? ''}
                  onChange={(event) =>
                    setNotes((current) => ({ ...current, [request.businessId]: event.target.value }))
                  }
                  placeholder="Decision note (shown to the seller when rejecting)"
                  aria-label={`Decision note for ${request.name}`}
                  className="field mt-3 text-xs"
                  maxLength={600}
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => decide(request.businessId, 'APPROVE')}
                    disabled={busy !== null}
                    className="btn btn-signal text-[0.64rem] disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {approving ? 'Approving…' : 'Approve & verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(request.businessId, 'REJECT')}
                    disabled={busy !== null}
                    className="btn btn-ghost text-[0.64rem] disabled:opacity-40"
                  >
                    <XCircle className="h-3 w-3 text-[var(--nova-rose)]" />
                    {rejecting ? 'Rejecting…' : 'Reject'}
                  </button>
                  <Link
                    href={`/business/${request.slug}`}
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
          <p className="text-[0.56rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Decision ledger
          </p>
          <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
            Recent verification outcomes
          </h2>
        </div>
        {decisions.length === 0 ? (
          <p className="p-5 text-center text-[0.74rem] text-[var(--nova-muted)]">
            No verification decisions recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--nova-line)]">
            {decisions.map((decision) => (
              <div
                key={`${decision.businessId}-${decision.decidedAt ?? 'none'}`}
                className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[0.74rem] font-semibold text-[var(--nova-text)]">
                    {decision.name}
                    <span className="ml-1.5 font-normal text-[var(--nova-faint)]">
                      · {decision.city}
                    </span>
                  </p>
                  <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">
                    {decision.decidedAt ? formatDate(decision.decidedAt) : '—'}
                    {decision.decisionNote ? ` · ${decision.decisionNote}` : ''}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.1em] ${
                    decision.status === 'APPROVED'
                      ? 'border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/10 text-[var(--nova-lime)]'
                      : 'border-[var(--nova-rose)]/35 bg-[var(--nova-rose)]/10 text-[var(--nova-rose)]'
                  }`}
                >
                  {decision.status === 'APPROVED' ? (
                    <FileCheck2 className="h-2.5 w-2.5" />
                  ) : (
                    <XCircle className="h-2.5 w-2.5" />
                  )}
                  {decision.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
