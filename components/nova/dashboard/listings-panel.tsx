'use client';

import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Ban,
  CircleDollarSign,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog, EmptyState, Modal, StatusPill } from '@/components/nova/dashboard/primitives';
import { ImageUploader } from '@/components/nova/dashboard/image-uploader';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { Combobox } from '@/components/nova/combobox';
import { focusFirstInvalid } from '@/lib/form-utils';
import { formatDate, formatXAF } from '@/lib/format';
import type {
  SellerBusiness,
  SellerProduct,
  SellerService,
} from '@/components/nova/dashboard/types';

type Kind = 'product' | 'service';

interface ListingForm {
  title: string;
  description: string;
  price: string;
  condition: string;
  areasServed: string;
  imageUrl: string;
  status: string;
}

const EMPTY_FORM: ListingForm = {
  title: '',
  description: '',
  price: '',
  condition: 'new',
  areasServed: '',
  imageUrl: '',
  status: 'PUBLISHED',
};

const FILTERS = ['ALL', 'PUBLISHED', 'DRAFT', 'ARCHIVED'] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_LABELS: Record<Filter, string> = {
  ALL: 'All',
  PUBLISHED: 'Published',
  DRAFT: 'Draft',
  ARCHIVED: 'Archived',
};

export function ListingsPanel({
  kind,
  business,
  products,
  services,
  maxProducts,
  maxServices,
  onRefresh,
  onAddKind,
  onSwitchKind,
}: {
  kind: Kind;
  business?: SellerBusiness;
  products: SellerProduct[];
  services: SellerService[];
  maxProducts: number;
  maxServices: number;
  onRefresh: () => Promise<void>;
  onAddKind: (kind: Kind) => void;
  onSwitchKind: (kind: Kind) => void;
}) {
  const own = useMemo(
    () => (kind === 'product' ? products : services).filter((row) => row.businessId === business?.id),
    [kind, products, services, business?.id],
  );
  const max = kind === 'product' ? maxProducts : maxServices;
  const isProduct = kind === 'product';

  const [filter, setFilter] = useState<Filter>('ALL');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SellerProduct | SellerService | null>(null);
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SellerProduct | SellerService | null>(null);
  const [statusTarget, setStatusTarget] = useState<SellerProduct | SellerService | null>(null);

  const activeCount = own.filter((row) => row.status !== 'ARCHIVED').length;
  const atLimit = activeCount >= max;

  const filtered = own.filter((row) => {
    if (filter !== 'ALL' && row.status !== filter) return false;
    if (!query.trim()) return true;
    const needle = query.toLowerCase();
    return (
      row.title.toLowerCase().includes(needle) ||
      (row.description ?? '').toLowerCase().includes(needle)
    );
  });

  const priceOf = (row: SellerProduct | SellerService) =>
    isProduct ? (row as SellerProduct).price : (row as SellerService).startingPrice;

  const counts = {
    ALL: own.length,
    PUBLISHED: own.filter((row) => row.status === 'PUBLISHED').length,
    DRAFT: own.filter((row) => row.status === 'DRAFT').length,
    ARCHIVED: own.filter((row) => row.status === 'ARCHIVED').length,
  };

  function openCreate() {
    if (!business) {
      toast.error('Create a business first', {
        description: 'Listings always belong to a business profile.',
      });
      return;
    }
    if (atLimit) {
      toast.error('Plan limit reached', {
        description: `Your plan allows ${max} active ${kind}s per business.`,
      });
      return;
    }
    setEditing(null);
    setForm({ ...EMPTY_FORM, areasServed: isProduct ? '' : `${business.city} & Region` });
    setErrors({});
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(row: SellerProduct | SellerService) {
    setEditing(row);
    setForm({
      title: row.title,
      description: row.description ?? '',
      price: priceOf(row) == null ? '' : String(priceOf(row)),
      condition: isProduct ? (row as SellerProduct).condition : 'new',
      areasServed: isProduct ? '' : (row as SellerService).areasServed ?? '',
      imageUrl: row.imageUrl ?? '',
      status: row.status,
    });
    setErrors({});
    setFormError('');
    setFormOpen(true);
  }

  function patch(values: Partial<ListingForm>) {
    setForm((current) => ({ ...current, ...values }));
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next = { ...current };
      for (const key of Object.keys(values)) delete next[key];
      return next;
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!business) return;
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) nextErrors.title = `Enter a title for this ${kind}.`;
    if (form.price !== '') {
      const numeric = Number(form.price);
      if (!Number.isFinite(numeric) || numeric < 0) {
        nextErrors.price = 'Enter 0 or more, or leave blank for “Price on request”.';
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstInvalid(['listing-title', 'listing-price']);
      return;
    }
    setErrors({});
    setBusy(true);
    const endpoint = isProduct ? '/api/seller/product' : '/api/seller/service';
    const payload: Record<string, unknown> = {
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl,
      status: form.status,
    };
    if (isProduct) {
      payload.price = form.price === '' ? null : Number(form.price);
      payload.condition = form.condition;
      payload.businessId = business.id;
      if (editing) payload.productId = editing.id;
    } else {
      payload.startingPrice = form.price === '' ? null : Number(form.price);
      payload.areasServed = form.areasServed;
      payload.businessId = business.id;
      if (editing) payload.serviceId = editing.id;
    }

    try {
      const response = await fetch(endpoint, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFormError(data.message ?? `Could not save the ${kind}.`);
        setBusy(false);
        return;
      }
      toast.success(editing ? `${isProduct ? 'Product' : 'Service'} updated` : `${isProduct ? 'Product' : 'Service'} created`, {
        description: editing
          ? 'Content changes re-enter moderation before appearing publicly.'
          : 'Published to your profile and queued for moderation.',
      });
      setFormOpen(false);
      await onRefresh();
    } catch {
      setFormError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(row: SellerProduct | SellerService, status: string) {
    setBusy(true);
    const endpoint = isProduct ? '/api/seller/product' : '/api/seller/service';
    try {
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isProduct
            ? { productId: row.id, status }
            : { serviceId: row.id, status },
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.message ?? 'Could not change status.');
      } else {
        toast.success('Status updated');
        await onRefresh();
      }
    } finally {
      setBusy(false);
      setStatusTarget(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    const endpoint = isProduct ? '/api/seller/product' : '/api/seller/service';
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isProduct ? { productId: deleteTarget.id } : { serviceId: deleteTarget.id },
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.message ?? 'Could not delete the listing.');
      } else {
        toast.success('Listing deleted');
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
            {isProduct ? (
              <Package className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            ) : (
              <Wrench className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            )}
            {isProduct ? 'Product catalogue' : 'Service catalogue'}
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            {activeCount} of {max} active {kind}s
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            {isProduct
              ? 'Products give buyers something concrete to ask about. Prices are optional — leave blank for “Price on request”.'
              : 'Services capture buyers who are ready to book. Describe what you deliver and the areas you cover.'}
            {business ? ` Currently editing ${business.name}.` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-xl border border-[var(--nova-line)] p-0.5">
            <button
              type="button"
              onClick={() => onSwitchKind('product')}
              className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
                isProduct
                  ? 'bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                  : 'text-[var(--nova-faint)]'
              }`}
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => onSwitchKind('service')}
              className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold ${
                !isProduct
                  ? 'bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]'
                  : 'text-[var(--nova-faint)]'
              }`}
            >
              Services
            </button>
          </div>
          <button type="button" onClick={openCreate} className="btn btn-signal text-xs">
            <Plus className="h-3.5 w-3.5" />
            New {kind}
          </button>
        </div>
      </div>

      <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold transition-colors ${
                filter === option
                  ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                  : 'text-[var(--nova-faint)] hover:text-[var(--nova-text)]'
              }`}
            >
              {FILTER_LABELS[option]}
              <span className="ml-1 text-[0.56rem] opacity-70">{counts[option]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${kind}s…`}
            aria-label={`Search ${kind}s`}
            className="field pl-9 text-xs"
          />
        </div>
      </div>

      {!business ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No business selected"
          message="Create a business profile before adding listings."
          action={
            <button
              type="button"
              onClick={() => onAddKind('product')}
              className="btn btn-signal text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Go to businesses
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={isProduct ? <Package className="h-6 w-6" /> : <Wrench className="h-6 w-6" />}
          title={
            own.length === 0
              ? `No ${kind}s yet`
              : `No ${kind}s match this filter`
          }
          message={
            own.length === 0
              ? `Add your first ${kind} so buyers know exactly what you offer.`
              : 'Try another status filter or clear the search.'
          }
          action={
            own.length === 0 ? (
              <button type="button" onClick={openCreate} className="btn btn-signal text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add {kind}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFilter('ALL');
                  setQuery('');
                }}
                className="btn btn-ghost text-xs"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="hidden grid-cols-[1fr_9rem_8rem_9rem] items-center gap-3 border-b border-[var(--nova-line)] px-4 py-2.5 text-[0.54rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] lg:grid">
            <span>{isProduct ? 'Product' : 'Service'}</span>
            <span>Price</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-[var(--nova-line)]">
            {filtered.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-1 items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--nova-panel-2)] lg:grid-cols-[1fr_9rem_8rem_9rem]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--nova-line)] ${
                      isProduct
                        ? 'bg-[var(--nova-cyan)]/10 text-[var(--nova-cyan)]'
                        : 'bg-[var(--nova-solar)]/10 text-[var(--nova-solar)]'
                    }`}
                  >
                    {row.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.imageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : isProduct ? (
                      <Package className="h-5 w-5" />
                    ) : (
                      <Wrench className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[0.8rem] font-semibold text-[var(--nova-text)]">
                      {row.title}
                    </p>
                    <p className="line-clamp-1 text-[0.66rem] text-[var(--nova-faint)]">
                      {row.description || 'No description yet'}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 lg:hidden">
                      <StatusPill status={row.status} />
                      <span className="text-[0.66rem] font-semibold text-[var(--nova-text-soft)]">
                        {formatXAF(priceOf(row))}
                      </span>
                      {row.moderationStatus === 'PENDING_REVIEW' ? (
                        <span className="text-[0.56rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-solar)]">
                          In review
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="hidden lg:block">
                  <p className="text-[0.74rem] font-semibold text-[var(--nova-text)]">
                    {formatXAF(priceOf(row))}
                  </p>
                  <p className="text-[0.58rem] text-[var(--nova-faint)]">
                    {isProduct
                      ? `${(row as SellerProduct).condition} · ${(row as SellerProduct).availability.replace(/_/g, ' ')}`
                      : (row as SellerService).areasServed || 'Areas not set'}
                  </p>
                </div>

                <div className="hidden flex-col gap-1 lg:flex">
                  <StatusPill status={row.status} />
                  {row.moderationStatus === 'PENDING_REVIEW' ? (
                    <span className="text-[0.54rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-solar)]">
                      In review
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-end gap-1">
                  <span className="mr-auto text-[0.56rem] text-[var(--nova-faint)] lg:hidden">
                    Updated {formatDate(row.updatedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                    aria-label={`Edit ${row.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusTarget(row)}
                    className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-solar)] hover:text-[var(--nova-solar)]"
                    aria-label={
                      row.status === 'ARCHIVED'
                        ? `Restore ${row.title}`
                        : `Archive ${row.title}`
                    }
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(row)}
                    className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]"
                    aria-label={`Delete ${row.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {atLimit ? (
        <div className="rounded-2xl border border-[var(--nova-solar)]/25 bg-[var(--nova-solar)]/8 p-4">
          <p className="inline-flex items-center gap-2 text-[0.78rem] font-bold text-[var(--nova-text)]">
            <Ban className="h-4 w-4 text-[var(--nova-solar)]" />
            All {max} {kind} slots on this business are occupied
          </p>
          <p className="mt-1 text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
            Archive an existing {kind} to free a slot, or upgrade your plan for more capacity.
            Archived listings keep their history.
          </p>
        </div>
      ) : null}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.title}` : `New ${kind}`}
        description={
          editing
            ? 'Content edits re-enter moderation. Status changes apply immediately.'
            : `This publishes a new ${kind} on ${business?.name ?? 'your profile'} and queues it for review.`
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="btn btn-ghost text-xs"
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="listing-form"
              className="btn btn-solar text-xs"
              disabled={busy}
            >
              {busy ? 'Saving…' : editing ? 'Save changes' : `Publish ${kind}`}
            </button>
          </>
        }
      >
        <form id="listing-form" onSubmit={save} noValidate className="space-y-3.5">
          {formError ? (
            <div role="alert" className="rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.74rem] text-[var(--nova-rose)]">
              {formError}
            </div>
          ) : null}

          <div>
            <label htmlFor="listing-title" className="field-label">
              Title
            </label>
            <input
              id="listing-title"
              value={form.title}
              onChange={(event) => patch({ title: event.target.value })}
              className={fieldClass(Boolean(errors.title))}
              aria-invalid={Boolean(errors.title) || undefined}
              placeholder={isProduct ? 'e.g. Fresh smoked fish — 5kg box' : 'e.g. Same-day appliance repair'}
              required
            />
            <FieldMessage>{errors.title}</FieldMessage>
          </div>

          <div>
            <label htmlFor="listing-description" className="field-label">
              Description
            </label>
            <textarea
              id="listing-description"
              value={form.description}
              onChange={(event) => patch({ description: event.target.value })}
              rows={3}
              maxLength={5000}
              className="field resize-y"
              placeholder="What is included, sizes, materials, lead time, guarantees…"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="listing-price" className="field-label">
                {isProduct ? 'Price (XAF)' : 'Starting price (XAF)'}
              </label>
              <div className="relative">
                <CircleDollarSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="listing-price"
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(event) => patch({ price: event.target.value })}
                  className={fieldClass(Boolean(errors.price), 'pl-9')}
                  aria-invalid={Boolean(errors.price) || undefined}
                  placeholder="Leave blank for on request"
                />
              </div>
              <FieldMessage>{errors.price}</FieldMessage>
            </div>
            {isProduct ? (
              <div>
                <label htmlFor="listing-condition" className="field-label">
                  Condition
                </label>
                <Combobox
                  id="listing-condition"
                  value={form.condition}
                  onChange={(value) => patch({ condition: value })}
                  options={[
                    { value: 'new', label: 'New' },
                    { value: 'used', label: 'Used' },
                    { value: 'refurbished', label: 'Refurbished' },
                  ]}
                  placeholder="Search a condition…"
                  allowCustom={false}
                  emptyHint="Condition must be New, Used or Refurbished so buyers can filter it."
                />
              </div>
            ) : (
              <div>
                <label htmlFor="listing-areas" className="field-label">
                  Areas served
                </label>
                <input
                  id="listing-areas"
                  value={form.areasServed}
                  onChange={(event) => patch({ areasServed: event.target.value })}
                  className="field"
                  placeholder="e.g. Douala, Yaoundé"
                />
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
            <ImageUploader
              value={form.imageUrl}
              onChange={(url) => patch({ imageUrl: url })}
              label={`${isProduct ? 'Product' : 'Service'} photo (optional)`}
              disabled={busy}
            />
            <div>
              <label htmlFor="listing-status" className="field-label">
                Visibility
              </label>
              <Combobox
                id="listing-status"
                value={form.status}
                onChange={(value) => patch({ status: value })}
                options={[
                  { value: 'PUBLISHED', label: 'Published' },
                  { value: 'DRAFT', label: 'Draft' },
                  { value: 'ARCHIVED', label: 'Archived' },
                ]}
                placeholder="Select or type visibility"
                allowCustom
              />
            </div>
          </div>

          <p className="inline-flex items-start gap-1.5 text-[0.64rem] text-[var(--nova-faint)]">
            <UploadCloud className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-cyan)]" />
            New and edited content is reviewed before it appears in the public directory. Your
            profile stays live throughout.
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={statusTarget?.status === 'ARCHIVED' ? 'Restore this listing?' : 'Archive this listing?'}
        message={
          statusTarget?.status === 'ARCHIVED'
            ? `'${statusTarget?.title}' will return to the public catalogue.`
            : `'${statusTarget?.title}' will be hidden from the public catalogue. You can restore it at any time.`
        }
        confirmLabel={statusTarget?.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
        busy={busy}
        onConfirm={() =>
          statusTarget &&
          setStatus(statusTarget, statusTarget.status === 'ARCHIVED' ? 'PUBLISHED' : 'ARCHIVED')
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this listing permanently?"
        message={`'${deleteTarget?.title}' will be removed from ERNEXIA. This cannot be undone. Consider archiving instead if you may reuse it.`}
        confirmLabel="Delete permanently"
        busy={busy}
        onConfirm={confirmDelete}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onAddKind(isProduct ? 'service' : 'product')}
          className="inline-flex items-center gap-1 text-[0.66rem] font-bold text-[var(--nova-cyan)]"
        >
          Go to {isProduct ? 'services' : 'products'}
          <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
