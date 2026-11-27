'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  CircleDollarSign,
  CreditCard,
  Layers,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  StatusPill,
} from '@/components/nova/dashboard/primitives';
import { formatDate, formatNumber, formatXAF } from '@/lib/format';
import type {
  AdminAdPackage,
  AdminCampaign,
  AdminData,
  AdminPlan,
} from '@/components/nova/admin/types';

/* ─────────────────────────────────────────────────────────────────────────────
   Plans
   ───────────────────────────────────────────────────────────────────────────── */

interface PlanForm {
  name: string;
  description: string;
  priceMonthly: string;
  priceYearly: string;
  maxBusinesses: string;
  maxProductsPerBusiness: string;
  maxServicesPerBusiness: string;
  isFeaturedEligible: boolean;
  advancedAnalytics: boolean;
  isPopular: boolean;
  isActive: boolean;
}

function planToForm(plan: AdminPlan): PlanForm {
  return {
    name: plan.name,
    description: plan.description,
    priceMonthly: String(plan.priceMonthly),
    priceYearly: String(plan.priceYearly),
    maxBusinesses: String(plan.maxBusinesses),
    maxProductsPerBusiness: String(plan.maxProductsPerBusiness),
    maxServicesPerBusiness: String(plan.maxServicesPerBusiness),
    isFeaturedEligible: plan.isFeaturedEligible,
    advancedAnalytics: plan.advancedAnalytics,
    isPopular: plan.isPopular,
    isActive: plan.isActive,
  };
}

export function AdminPlans({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<AdminPlan | null>(null);
  const [form, setForm] = useState<PlanForm | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function open(plan: AdminPlan) {
    setEditing(plan);
    setForm(planToForm(plan));
    setError('');
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || !form) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/plan', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: editing.id,
          name: form.name,
          description: form.description,
          priceMonthly: Number(form.priceMonthly),
          priceYearly: Number(form.priceYearly),
          maxBusinesses: Number(form.maxBusinesses),
          maxProductsPerBusiness: Number(form.maxProductsPerBusiness),
          maxServicesPerBusiness: Number(form.maxServicesPerBusiness),
          isFeaturedEligible: form.isFeaturedEligible,
          advancedAnalytics: form.advancedAnalytics,
          isPopular: form.isPopular,
          isActive: form.isActive,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.message ?? 'Could not update the plan.');
        return;
      }
      toast.success('Plan updated', {
        description: 'New subscriptions and entitlement checks use these values immediately.',
      });
      setEditing(null);
      setForm(null);
      await onRefresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <Layers className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
          Entitlements
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          Plan configuration
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          These database values drive seller capacity checks, public pricing and analytics access.
          Changes are audited immediately. The free tier can never be given a price.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {data.plans.map((plan) => (
          <div key={plan.id} className="panel flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
                  {plan.name}
                </p>
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                  {plan.code}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusPill status={plan.isActive ? 'ACTIVE' : 'SUSPENDED'} />
                {plan.isPopular ? <span className="chip chip-solar text-[0.52rem]">Popular</span> : null}
              </div>
            </div>

            <p className="mt-2 text-[0.68rem] leading-snug text-[var(--nova-muted)]">
              {plan.description}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2">
                <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  Monthly
                </p>
                <p className="font-display text-sm font-semibold text-[var(--nova-text)]">
                  {formatXAF(plan.priceMonthly)}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2">
                <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  Yearly
                </p>
                <p className="font-display text-sm font-semibold text-[var(--nova-text)]">
                  {formatXAF(plan.priceYearly)}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-[0.68rem] text-[var(--nova-muted)]">
              <p>{plan.maxBusinesses} businesses</p>
              <p>
                {plan.maxProductsPerBusiness} products · {plan.maxServicesPerBusiness} services
              </p>
              <p>{plan.advancedAnalytics ? 'Advanced analytics' : 'Basic analytics'}</p>
              <p>{plan.isFeaturedEligible ? 'Featured eligible' : 'Not featured eligible'}</p>
            </div>

            <button type="button" onClick={() => open(plan)} className="btn btn-ghost mt-auto text-xs">
              <Pencil className="h-3.5 w-3.5" />
              Configure plan
            </button>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(editing && form)}
        onClose={() => {
          setEditing(null);
          setForm(null);
        }}
        title={`Configure ${editing?.name ?? 'plan'}`}
        description="Entitlement changes apply to new and existing subscriptions on the next request."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(null);
              }}
              className="btn btn-ghost text-xs"
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" form="plan-form" className="btn btn-signal text-xs" disabled={busy}>
              {busy ? 'Saving…' : 'Save plan'}
            </button>
          </>
        }
      >
        {form ? (
          <form id="plan-form" onSubmit={save} className="space-y-3.5">
            {error ? (
              <div className="rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.72rem] text-[var(--nova-rose)]">
                {error}
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-name" className="field-label">
                  Display name
                </label>
                <input
                  id="plan-name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="field"
                  required
                />
              </div>
              <div>
                <label htmlFor="plan-desc" className="field-label">
                  Short description
                </label>
                <input
                  id="plan-desc"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className="field"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-monthly" className="field-label">
                  Monthly price (XAF)
                </label>
                <input
                  id="plan-monthly"
                  type="number"
                  min="0"
                  value={form.priceMonthly}
                  onChange={(event) => setForm({ ...form, priceMonthly: event.target.value })}
                  className="field"
                  disabled={editing?.code === 'FREE'}
                />
              </div>
              <div>
                <label htmlFor="plan-yearly" className="field-label">
                  Yearly price (XAF)
                </label>
                <input
                  id="plan-yearly"
                  type="number"
                  min="0"
                  value={form.priceYearly}
                  onChange={(event) => setForm({ ...form, priceYearly: event.target.value })}
                  className="field"
                  disabled={editing?.code === 'FREE'}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="plan-biz" className="field-label">
                  Max businesses
                </label>
                <input
                  id="plan-biz"
                  type="number"
                  min="1"
                  value={form.maxBusinesses}
                  onChange={(event) => setForm({ ...form, maxBusinesses: event.target.value })}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="plan-products" className="field-label">
                  Products / business
                </label>
                <input
                  id="plan-products"
                  type="number"
                  min="1"
                  value={form.maxProductsPerBusiness}
                  onChange={(event) =>
                    setForm({ ...form, maxProductsPerBusiness: event.target.value })
                  }
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="plan-services" className="field-label">
                  Services / business
                </label>
                <input
                  id="plan-services"
                  type="number"
                  min="1"
                  value={form.maxServicesPerBusiness}
                  onChange={(event) =>
                    setForm({ ...form, maxServicesPerBusiness: event.target.value })
                  }
                  className="field"
                />
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['isFeaturedEligible', 'Featured eligibility'],
                  ['advancedAnalytics', 'Advanced analytics'],
                  ['isPopular', 'Mark as popular'],
                  ['isActive', 'Plan is purchasable'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2 text-[0.7rem] font-semibold text-[var(--nova-text)]"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(event) => setForm({ ...form, [key]: event.target.checked })}
                    className="h-3.5 w-3.5 accent-[var(--nova-cyan)]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Payments
   ───────────────────────────────────────────────────────────────────────────── */

const PAYMENT_FILTERS = ['ALL', 'PAID', 'AWAITING_PAYMENT', 'PROCESSING', 'FAILED', 'REFUNDED'] as const;

export function AdminPayments({ data }: { data: AdminData }) {
  const [filter, setFilter] = useState<(typeof PAYMENT_FILTERS)[number]>('ALL');

  const rows = useMemo(
    () => data.payments.filter((payment) => filter === 'ALL' || payment.status === filter),
    [data.payments, filter],
  );

  const paidTotal = data.payments
    .filter((payment) => payment.status === 'PAID')
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
  const refundedTotal = data.payments
    .filter((payment) => payment.status === 'REFUNDED')
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <CreditCard className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
          Financial ledger
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          Payments &amp; revenue
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Only provider-verified <strong>PAID</strong> orders count as revenue. Pending orders are
          shown separately and never inflate the total.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Verified revenue',
            value: formatXAF(paidTotal),
            icon: CircleDollarSign,
            accent: '#B6FF5C',
          },
          {
            label: 'Pending value',
            value: formatXAF(data.stats.pendingRevenueXaf),
            icon: Activity,
            accent: '#FF9A1F',
          },
          {
            label: 'Paid orders',
            value: formatNumber(data.stats.paidOrders),
            icon: Receipt,
            accent: '#3FE0FF',
          },
          {
            label: 'Refunded',
            value: formatXAF(refundedTotal),
            icon: TrendingUp,
            accent: '#FF6F91',
          },
        ].map((tile) => (
          <div key={tile.label} className="panel p-4">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                color: tile.accent,
                background: `color-mix(in srgb, ${tile.accent} 12%, transparent)`,
              }}
            >
              <tile.icon className="h-4 w-4" />
            </span>
            <p className="mt-3 font-display text-xl font-semibold text-[var(--nova-text)]">
              {tile.value}
            </p>
            <p className="mt-0.5 text-[0.66rem] font-semibold text-[var(--nova-faint)]">
              {tile.label}
            </p>
          </div>
        ))}
      </div>

      <div className="panel flex flex-wrap gap-1 p-2.5">
        {PAYMENT_FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={`rounded-lg px-2.5 py-1.5 text-[0.64rem] font-bold ${
              filter === option
                ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                : 'text-[var(--nova-faint)]'
            }`}
          >
            {option === 'ALL' ? 'All orders' : option.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No orders in this state"
          message="Payment orders appear here as sellers start checkout, and revenue is recognised only after webhook verification."
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="hidden grid-cols-[8rem_1fr_8rem_8rem_7rem] gap-3 border-b border-[var(--nova-line)] px-4 py-2.5 text-[0.52rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] lg:grid">
            <span>Order</span>
            <span>Seller</span>
            <span>Amount</span>
            <span>Item</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-[var(--nova-line)]">
            {rows.map((payment) => (
              <div
                key={payment.id}
                className="grid grid-cols-1 items-center gap-2 px-4 py-2.5 lg:grid-cols-[8rem_1fr_8rem_8rem_7rem]"
              >
                <div>
                  <p className="truncate font-mono text-[0.58rem] text-[var(--nova-faint)]">
                    {payment.orderId}
                  </p>
                  <p className="text-[0.56rem] text-[var(--nova-faint)]">
                    {formatDate(payment.createdAt)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[0.68rem] font-semibold text-[var(--nova-text)]">
                    {data.users.find((user) => user.id === payment.sellerId)?.email ??
                      payment.sellerId}
                  </p>
                  <p className="truncate text-[0.56rem] text-[var(--nova-faint)]">
                    {payment.provider}
                  </p>
                </div>
                <p className="text-[0.74rem] font-semibold text-[var(--nova-text)]">
                  {formatXAF(payment.amount)}
                </p>
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-[var(--nova-muted)]">
                    {payment.itemType}
                  </p>
                  {payment.verifiedAt ? (
                    <p className="text-[0.54rem] text-[var(--nova-faint)]">
                      verified {formatDate(payment.verifiedAt)}
                    </p>
                  ) : null}
                </div>
                <StatusPill status={payment.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="panel overflow-hidden">
        <div className="border-b border-[var(--nova-line)] p-4">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Active subscriptions
          </p>
          <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
            {data.subscriptions.length} seller{data.subscriptions.length === 1 ? '' : 's'} with an active plan
          </h2>
        </div>
        {data.subscriptions.length === 0 ? (
          <p className="p-5 text-center text-[0.74rem] text-[var(--nova-muted)]">
            No active subscriptions yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--nova-line)]">
            {data.subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[0.7rem] font-semibold text-[var(--nova-text)]">
                    {subscription.seller.email}
                  </p>
                  <p className="text-[0.56rem] text-[var(--nova-faint)]">
                    {subscription.plan.name} · {subscription.interval} · started{' '}
                    {formatDate(subscription.startsAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={subscription.status} />
                  <span className="text-[0.58rem] text-[var(--nova-faint)]">
                    {subscription.expiresAt ? `expires ${formatDate(subscription.expiresAt)}` : 'no expiry'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Advertising
   ───────────────────────────────────────────────────────────────────────────── */

export function AdminAdvertising({
  data,
  onRefresh,
}: {
  data: AdminData;
  onRefresh: () => Promise<void>;
}) {
  const [editingPackage, setEditingPackage] = useState<AdminAdPackage | null>(null);
  const [packageForm, setPackageForm] = useState({
    priceXaf: '',
    durationDays: '',
    isActive: true,
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    businessId: '',
    packageId: data.advertisingPackages[0]?.id ?? '',
    title: '',
    subtitle: '',
    targetCity: '',
    status: 'DRAFT',
  });
  const [deleteTarget, setDeleteTarget] = useState<AdminCampaign | null>(null);
  const [busy, setBusy] = useState(false);

  function openPackage(pkg: AdminAdPackage) {
    setEditingPackage(pkg);
    setPackageForm({
      priceXaf: String(pkg.priceXaf),
      durationDays: String(pkg.durationDays),
      isActive: pkg.isActive,
    });
  }

  async function savePackage(event: React.FormEvent) {
    event.preventDefault();
    if (!editingPackage) return;
    setBusy(true);
    try {
      const response = await fetch('/api/admin/advertising', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'package',
          packageId: editingPackage.id,
          priceXaf: Number(packageForm.priceXaf),
          durationDays: Number(packageForm.durationDays),
          isActive: packageForm.isActive,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not update the package.');
        return;
      }
      toast.success('Advertising package updated');
      setEditingPackage(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function updateCampaign(campaign: AdminCampaign, status: string) {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/advertising', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'campaign', campaignId: campaign.id, status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not update the campaign.');
        return;
      }
      toast.success('Campaign status updated');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function createCampaign(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch('/api/admin/advertising', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not create the campaign.');
        return;
      }
      toast.success('Campaign created');
      setCreateOpen(false);
      setCreateForm({
        businessId: '',
        packageId: data.advertisingPackages[0]?.id ?? '',
        title: '',
        subtitle: '',
        targetCity: '',
        status: 'DRAFT',
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const response = await fetch('/api/admin/advertising', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: deleteTarget.id }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not delete the campaign.');
      } else {
        toast.success('Campaign deleted');
        await onRefresh();
      }
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Megaphone className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Sponsored placements
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            Advertising operations
          </h1>
          <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Packages define what sellers can buy. Campaigns control what is actually live. Statistics
            come from real impression and click records.
          </p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn btn-signal text-xs">
          <Plus className="h-3.5 w-3.5" />
          New campaign
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {data.advertisingPackages.map((pkg) => (
          <div key={pkg.id} className="panel p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-sm font-semibold text-[var(--nova-text)]">
                  {pkg.name}
                </p>
                <p className="text-[0.54rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  {pkg.placement.replace(/_/g, ' ')}
                </p>
              </div>
              <StatusPill status={pkg.isActive ? 'ACTIVE' : 'SUSPENDED'} />
            </div>
            <p className="mt-2 line-clamp-2 text-[0.66rem] text-[var(--nova-muted)]">
              {pkg.description}
            </p>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
                  {formatXAF(pkg.priceXaf)}
                </p>
                <p className="text-[0.56rem] text-[var(--nova-faint)]">{pkg.durationDays} days</p>
              </div>
              <button
                type="button"
                onClick={() => openPackage(pkg)}
                className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                aria-label={`Edit ${pkg.name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {data.campaigns.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="h-6 w-6" />}
          title="No campaigns yet"
          message="Create a campaign against any business and package to start selling placements."
          action={
            <button type="button" onClick={() => setCreateOpen(true)} className="btn btn-signal text-xs">
              <Plus className="h-3.5 w-3.5" />
              Create campaign
            </button>
          }
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="border-b border-[var(--nova-line)] p-4">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Campaign ledger
            </p>
          </div>
          <div className="divide-y divide-[var(--nova-line)]">
            {data.campaigns.map((campaign) => (
              <div key={campaign.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.74rem] font-semibold text-[var(--nova-text)]">
                    {campaign.title}
                  </p>
                  <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">
                    {campaign.business.name} · {campaign.package.name} ·{' '}
                    {campaign.targetCity || 'Nationwide'} · {campaign.impressionsCount} impressions ·{' '}
                    {campaign.clicksCount} clicks
                  </p>
                </div>
                <div className="relative">
                  <input
                    list={`camp-status-list-${campaign.id}`}
                    value={campaign.status.replace(/_/g, ' ')}
                    onChange={(event) => {
                      const val = event.target.value.toUpperCase().replace(/\s+/g, '_');
                      updateCampaign(campaign, val);
                    }}
                    disabled={busy}
                    placeholder="Status"
                    aria-label={`Status for ${campaign.title}`}
                    className="field w-28 py-1.5 text-[0.64rem]"
                  />
                  <datalist id={`camp-status-list-${campaign.id}`}>
                    {[
                      'DRAFT',
                      'PENDING_PAYMENT',
                      'PENDING_APPROVAL',
                      'ACTIVE',
                      'PAUSED',
                      'COMPLETED',
                      'REJECTED',
                    ].map((status) => (
                      <option key={status} value={status.replace(/_/g, ' ')} />
                    ))}
                  </datalist>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(campaign)}
                  className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]"
                  aria-label={`Delete ${campaign.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(editingPackage)}
        onClose={() => setEditingPackage(null)}
        title={editingPackage?.name ?? 'Package'}
        description="Pricing changes affect new purchases only."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setEditingPackage(null)} className="btn btn-ghost text-xs">
              Cancel
            </button>
            <button type="submit" form="package-form" className="btn btn-signal text-xs" disabled={busy}>
              {busy ? 'Saving…' : 'Save package'}
            </button>
          </>
        }
      >
        <form id="package-form" onSubmit={savePackage} className="space-y-3">
          <div>
            <label htmlFor="pkg-price" className="field-label">
              Price (XAF)
            </label>
            <input
              id="pkg-price"
              type="number"
              min="0"
              value={packageForm.priceXaf}
              onChange={(event) => setPackageForm({ ...packageForm, priceXaf: event.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="pkg-days" className="field-label">
              Duration (days)
            </label>
            <input
              id="pkg-days"
              type="number"
              min="1"
              value={packageForm.durationDays}
              onChange={(event) =>
                setPackageForm({ ...packageForm, durationDays: event.target.value })
              }
              className="field"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[0.72rem] font-semibold text-[var(--nova-text)]">
            <input
              type="checkbox"
              checked={packageForm.isActive}
              onChange={(event) =>
                setPackageForm({ ...packageForm, isActive: event.target.checked })
              }
              className="h-3.5 w-3.5 accent-[var(--nova-cyan)]"
            />
            Available for purchase
          </label>
        </form>
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New campaign"
        description="Campaigns begin as drafts. Activate only after payment is verified."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className="btn btn-ghost text-xs">
              Cancel
            </button>
            <button type="submit" form="campaign-form" className="btn btn-signal text-xs" disabled={busy}>
              {busy ? 'Creating…' : 'Create campaign'}
            </button>
          </>
        }
      >
        <form id="campaign-form" onSubmit={createCampaign} className="space-y-3">
          <div>
            <label htmlFor="camp-business" className="field-label">
              Business
            </label>
            <input
              id="camp-business"
              list="camp-business-list"
              value={
                data.businesses.find((b) => b.id === createForm.businessId)?.name ??
                createForm.businessId
              }
              onChange={(event) => {
                const val = event.target.value;
                const match = data.businesses.find(
                  (b) => b.name.toLowerCase() === val.toLowerCase() || b.id === val,
                );
                setCreateForm({ ...createForm, businessId: match ? match.id : val });
              }}
              placeholder="Select or type business"
              className="field"
              required
            />
            <datalist id="camp-business-list">
              {data.businesses.map((business) => (
                <option key={business.id} value={business.name} />
              ))}
            </datalist>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="camp-package" className="field-label">
                Package
              </label>
              <input
                id="camp-package"
                list="camp-package-list"
                value={
                  data.advertisingPackages.find((p) => p.id === createForm.packageId)?.name ??
                  createForm.packageId
                }
                onChange={(event) => {
                  const val = event.target.value;
                  const match = data.advertisingPackages.find(
                    (p) => p.name.toLowerCase() === val.toLowerCase() || p.id === val,
                  );
                  setCreateForm({ ...createForm, packageId: match ? match.id : val });
                }}
                placeholder="Select or type package"
                className="field"
                required
              />
              <datalist id="camp-package-list">
                {data.advertisingPackages.map((pkg) => (
                  <option key={pkg.id} value={pkg.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="camp-status" className="field-label">
                Initial status
              </label>
              <input
                id="camp-status"
                list="camp-init-status-list"
                value={createForm.status.replace(/_/g, ' ')}
                onChange={(event) => {
                  const val = event.target.value.toUpperCase().replace(/\s+/g, '_');
                  setCreateForm({ ...createForm, status: val });
                }}
                placeholder="Select or type status"
                className="field"
              />
              <datalist id="camp-init-status-list">
                {['DRAFT', 'PENDING_PAYMENT', 'PENDING_APPROVAL', 'ACTIVE'].map((status) => (
                  <option key={status} value={status.replace(/_/g, ' ')} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <label htmlFor="camp-title" className="field-label">
              Campaign title
            </label>
            <input
              id="camp-title"
              value={createForm.title}
              onChange={(event) => setCreateForm({ ...createForm, title: event.target.value })}
              className="field"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="camp-subtitle" className="field-label">
                Subtitle
              </label>
              <input
                id="camp-subtitle"
                value={createForm.subtitle}
                onChange={(event) => setCreateForm({ ...createForm, subtitle: event.target.value })}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="camp-city" className="field-label">
                Target city
              </label>
              <input
                id="camp-city"
                value={createForm.targetCity}
                onChange={(event) => setCreateForm({ ...createForm, targetCity: event.target.value })}
                className="field"
                placeholder="Blank for nationwide"
              />
            </div>
          </div>
          <p className="inline-flex items-start gap-1.5 text-[0.62rem] text-[var(--nova-faint)]">
            <Loader2 className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-cyan)]" />
            Campaigns should only be activated after a verified payment. Sandbox activations are
            clearly labelled in the audit log.
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this campaign?"
        message={`'${deleteTarget?.title}' will be permanently removed. Its historical placement data will no longer be available.`}
        confirmLabel="Delete campaign"
        busy={busy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
