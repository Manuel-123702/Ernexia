'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileCheck2,
  Loader2,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { SellerBusiness, SellerData, SellerTab } from '@/components/nova/dashboard/types';
import { formatDate } from '@/lib/format';

const STATUS_COPY: Record<
  string,
  { label: string; tone: string; icon: typeof BadgeCheck; message: string }
> = {
  NONE: {
    label: 'Not requested',
    tone: 'text-[var(--nova-faint)]',
    icon: ShieldCheck,
    message: 'No verification request on record for this business.',
  },
  PENDING: {
    label: 'Awaiting review',
    tone: 'text-[var(--nova-solar)]',
    icon: Clock3,
    message: 'An administrator is reviewing your request. You will see the decision here.',
  },
  APPROVED: {
    label: 'Verified',
    tone: 'text-[var(--nova-lime)]',
    icon: BadgeCheck,
    message: 'This business carries the verified badge on its public profile.',
  },
  REJECTED: {
    label: 'Not approved',
    tone: 'text-[var(--nova-rose)]',
    icon: XCircle,
    message: 'The last request was not approved. Review the note and submit again.',
  },
};

export function VerificationPanel({
  data,
  business,
  onRefresh,
  onNavigate,
}: {
  data: SellerData;
  business?: SellerBusiness;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: SellerTab) => void;
}) {
  const [note, setNote] = useState('');
  const [contactPhone, setContactPhone] = useState(business?.phone ?? '');
  const [contactEmail, setContactEmail] = useState(business?.email ?? data.seller.email);
  const [attested, setAttested] = useState(false);
  const [busy, setBusy] = useState(false);

  const state = business?.verification;
  const status = business?.verifiedBadge ? 'APPROVED' : state?.status ?? 'NONE';
  const copy = STATUS_COPY[status] ?? STATUS_COPY.NONE;
  const StatusIcon = copy.icon;

  const canSubmit = Boolean(business) && status !== 'PENDING' && status !== 'APPROVED' && !busy;

  const others = useMemo(
    () => data.businesses.filter((entry) => entry.id !== business?.id),
    [data.businesses, business?.id],
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!business) return;
    if (!attested) {
      toast.error('Confirm that you own or manage this business.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/seller/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: business.id,
          note,
          contactPhone,
          contactEmail,
          attested,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not submit the request.');
        return;
      }
      toast.success('Verification requested');
      setNote('');
      setAttested(false);
      await onRefresh();
    } catch {
      toast.error('Network error while submitting the request.');
    } finally {
      setBusy(false);
    }
  }

  if (!business) {
    return (
      <div className="panel p-6 text-center">
        <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
          Add a business first
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--nova-muted)]">
          Verification applies to a specific business profile. Create or select one to continue.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('businesses')}
          className="btn btn-signal mt-4 text-xs"
        >
          Manage businesses
        </button>
      </div>
    );
  }

  const steps = [
    { key: 'request', label: 'Request submitted', done: Boolean(state?.requestedAt) },
    { key: 'review', label: 'Administrator review', done: status === 'APPROVED' || status === 'REJECTED' },
    { key: 'decision', label: 'Decision recorded', done: Boolean(state?.decidedAt) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <BadgeCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
            Trust & verification
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            {status === 'APPROVED' ? 'This business is verified.' : 'Request the verified badge.'}
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Verification is granted by the ERNEXIA administrator after a manual check. It is never
            automatic, and no payment grants it.
          </p>
        </div>
        <Link
          href={`/business/${business.slug}`}
          target="_blank"
          className="btn btn-ghost shrink-0 text-xs"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View public profile
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Status */}
        <div className="panel p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold text-[var(--nova-text)]">
                {business.name}
              </p>
              <p className="text-[0.68rem] text-[var(--nova-faint)]">
                {business.city}
                {business.region ? ` Â· ${business.region}` : ''}
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] ${copy.tone}`}
            >
              <StatusIcon className="h-3 w-3" />
              {copy.label}
            </span>
          </div>

          <p className="mt-3 text-[0.76rem] leading-relaxed text-[var(--nova-muted)]">
            {copy.message}
          </p>

          <div className="mt-4 space-y-2">
            {steps.map((step, index) => (
              <div key={step.key} className="flex items-center gap-2.5">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[0.58rem] font-bold ${
                    step.done
                      ? 'border-[var(--nova-lime)]/40 bg-[var(--nova-lime)]/12 text-[var(--nova-lime)]'
                      : 'border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] text-[var(--nova-faint)]'
                  }`}
                >
                  {step.done ? <CheckCircle2 className="h-3 w-3" /> : index + 1}
                </span>
                <span className="text-[0.72rem] font-semibold text-[var(--nova-text-soft)]">
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          <dl className="mt-4 grid gap-2 border-t border-[var(--nova-line)] pt-3 text-[0.68rem]">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--nova-faint)]">Requested</dt>
              <dd className="truncate font-semibold text-[var(--nova-text)]">
                {state?.requestedAt ? formatDate(state.requestedAt) : 'â€”'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--nova-faint)]">Decided</dt>
              <dd className="truncate font-semibold text-[var(--nova-text)]">
                {state?.decidedAt ? formatDate(state.decidedAt) : 'â€”'}
              </dd>
            </div>
          </dl>

          {state?.note ? (
            <div className="mt-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
              <p className="text-[0.54rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                Your last submission
              </p>
              <p className="mt-1 whitespace-pre-line text-[0.7rem] leading-relaxed text-[var(--nova-muted)]">
                {state.note}
              </p>
            </div>
          ) : null}

          {state?.decisionNote ? (
            <div className="mt-2 rounded-xl border border-[var(--nova-rose)]/25 bg-[var(--nova-rose)]/8 p-3">
              <p className="text-[0.54rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-rose)]">
                Administrator note
              </p>
              <p className="mt-1 whitespace-pre-line text-[0.7rem] leading-relaxed text-[var(--nova-text-soft)]">
                {state.decisionNote}
              </p>
            </div>
          ) : null}
        </div>

        {/* Form */}
        <div className="panel p-5">
          {status === 'APPROVED' ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/8 p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-lime)]/15 text-[var(--nova-lime)]">
                <FileCheck2 className="h-6 w-6" />
              </span>
              <p className="mt-3 font-display text-base font-semibold text-[var(--nova-text)]">
                Badge active
              </p>
              <p className="mt-1 max-w-xs text-[0.74rem] leading-relaxed text-[var(--nova-muted)]">
                Buyers now see the verified mark on this profile. Keep your contact details current
                so the badge stays meaningful.
              </p>
            </div>
          ) : status === 'PENDING' ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[var(--nova-solar)]/30 bg-[var(--nova-solar)]/8 p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]">
                <Clock3 className="h-6 w-6" />
              </span>
              <p className="mt-3 font-display text-base font-semibold text-[var(--nova-text)]">
                In the review queue
              </p>
              <p className="mt-1 max-w-xs text-[0.74rem] leading-relaxed text-[var(--nova-muted)]">
                Your request is with the administrator. Nothing else is needed from you right now.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="field-label" htmlFor="verify-phone">
                  Contact phone for verification
                </label>
                <input
                  id="verify-phone"
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+237 6XX XXX XXX"
                  className="field text-xs"
                  inputMode="tel"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="verify-email">
                  Contact email
                </label>
                <input
                  id="verify-email"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  placeholder="you@company.cm"
                  className="field text-xs"
                  type="email"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="verify-note">
                  How can we confirm ownership?
                </label>
                <textarea
                  id="verify-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                  maxLength={600}
                  placeholder="For example: the phone number matches the company registration, a utility bill shows the trading address, or a public listing links to this business."
                  className="field text-xs"
                />
                <p className="mt-1 text-[0.62rem] text-[var(--nova-faint)]">
                  {note.length}/600 Â· minimum 20 characters
                </p>
              </div>
              <label className="flex items-start gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 text-[0.68rem] leading-relaxed text-[var(--nova-muted)]">
                <input
                  type="checkbox"
                  checked={attested}
                  onChange={(event) => setAttested(event.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--nova-solar)]"
                />
                I confirm I own or manage this business and the contact details above are mine to
                share.
              </label>
              <button
                type="submit"
                disabled={!canSubmit}
                className="btn btn-solar w-full text-xs disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {busy ? 'Submittingâ€¦' : 'Submit for review'}
              </button>
              <p className="flex items-start gap-1.5 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                Never send passwords or payment details. The administrator will only look at public
                business evidence.
              </p>
            </form>
          )}
        </div>
      </div>

      {others.length > 0 ? (
        <div className="panel overflow-hidden">
          <div className="border-b border-[var(--nova-line)] p-4">
            <p className="text-[0.56rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Other businesses
            </p>
            <p className="mt-1 text-[0.74rem] text-[var(--nova-muted)]">
              Verification is requested per profile. Switch business context to request another.
            </p>
          </div>
          <div className="divide-y divide-[var(--nova-line)]">
            {others.map((entry) => {
              const entryStatus = entry.verifiedBadge ? 'APPROVED' : entry.verification?.status ?? 'NONE';
              const entryCopy = STATUS_COPY[entryStatus] ?? STATUS_COPY.NONE;
              return (
                <div key={entry.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[0.74rem] font-semibold text-[var(--nova-text)]">
                      {entry.name}
                    </p>
                    <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">{entry.city}</p>
                  </div>
                  <span className={`shrink-0 text-[0.6rem] font-bold ${entryCopy.tone}`}>
                    {entryCopy.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
