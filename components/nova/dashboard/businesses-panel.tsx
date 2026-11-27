'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Ban,
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Power,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Monogram } from '@/components/nova/monogram';
import { CategoryIcon } from '@/components/nova/category-icon';
import { Combobox } from '@/components/nova/combobox';
import { ConfirmDialog, EmptyState, Modal, StatusPill } from '@/components/nova/dashboard/primitives';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { focusFirstInvalid } from '@/lib/form-utils';
import { CATEGORY_META, categoryMeta } from '@/lib/constants/categories';
import { CAMEROON_CITIES, CAMEROON_REGIONS } from '@/lib/cameroon-geography';
import { formatDate } from '@/lib/format';
import type { SellerBusiness } from '@/components/nova/dashboard/types';

interface BusinessForm {
  name: string;
  categorySlug: string;
  businessType: 'product' | 'service' | 'both';
  description: string;
  region: string;
  city: string;
  locality: string;
  address: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  website: string;
}

const EMPTY_FORM: BusinessForm = {
  name: '',
  categorySlug: 'supermarkets-groceries',
  businessType: 'both',
  description: '',
  region: '',
  city: '',
  locality: '',
  address: '',
  whatsappNumber: '+237 ',
  phone: '',
  email: '',
  website: '',
};

export function BusinessesPanel({
  businesses,
  activeBizId,
  maxBusinesses,
  productCounts,
  serviceCounts,
  onRefresh,
  onSwitch,
}: {
  businesses: SellerBusiness[];
  activeBizId: string;
  maxBusinesses: number;
  productCounts: Record<string, number>;
  serviceCounts: Record<string, number>;
  onRefresh: () => Promise<void>;
  onSwitch: (id: string) => Promise<void>;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SellerBusiness | null>(null);
  const [form, setForm] = useState<BusinessForm>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<SellerBusiness | null>(null);
  const [pauseTarget, setPauseTarget] = useState<SellerBusiness | null>(null);

  const cityOptions = useMemo(
    () =>
      [...CAMEROON_CITIES]
        .sort(
          (a, b) =>
            Number(Boolean(b.isMajorHub)) - Number(Boolean(a.isMajorHub)) ||
            a.name.localeCompare(b.name),
        )
        .slice(0, 140),
    [],
  );

  const atLimit = businesses.length >= maxBusinesses;

  function patch(values: Partial<BusinessForm>) {
    setForm((current) => ({ ...current, ...values }));
    setFieldErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next = { ...current };
      for (const key of Object.keys(values)) delete next[key === 'whatsappNumber' ? 'whatsapp' : key];
      return next;
    });
  }

  function openCreate() {
    if (atLimit) {
      toast.error('Plan limit reached', {
        description: `Your ${maxBusinesses}-business allowance is full. Upgrade to add more.`,
      });
      return;
    }
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(business: SellerBusiness) {
    setEditing(business);
    setForm({
      name: business.name,
      categorySlug: business.categorySlug,
      businessType: (['product', 'service', 'both'].includes(business.businessType)
        ? business.businessType
        : 'both') as BusinessForm['businessType'],
      description: business.description ?? '',
      region: business.region ?? '',
      city: business.city,
      locality: business.locality ?? '',
      address: business.address ?? '',
      whatsappNumber: business.whatsappNumber,
      phone: business.phone ?? '',
      email: business.email ?? '',
      website: business.website ?? '',
    });
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Enter the business name.';
    if (!form.city.trim()) next.city = 'Enter the city or town.';
    if (!form.whatsappNumber.trim() || form.whatsappNumber.replace(/\D/g, '').length < 9) {
      next.whatsapp = 'Enter the WhatsApp number customers should use.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      focusFirstInvalid(['biz-name', 'biz-city', 'biz-whatsapp', 'biz-email']);
      return;
    }
    setFieldErrors({});
    setBusy(true);
    try {
      const response = await fetch('/api/seller/business', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          editing ? { ...form, businessId: editing.id } : form,
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message ?? 'Could not save the business.');
        setBusy(false);
        return;
      }
      toast.success(editing ? 'Business updated' : 'Business created', {
        description: editing
          ? 'Your public profile now reflects the change.'
          : 'It is live in the national directory immediately.',
      });
      setFormOpen(false);
      await onRefresh();
      if (!editing && data.business?.id) {
        await onSwitch(data.business.id);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisibility(business: SellerBusiness) {
    setBusy(true);
    try {
      const next = business.status === 'SUSPENDED' ? 'ACTIVE' : 'PAUSED';
      const response = await fetch('/api/seller/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id, visibility: next }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.message ?? 'Could not change visibility.');
      } else {
        toast.success(next === 'PAUSED' ? 'Profile paused' : 'Profile reactivated');
        await onRefresh();
      }
    } finally {
      setBusy(false);
      setPauseTarget(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const response = await fetch('/api/seller/business', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: deleteTarget.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.message ?? 'Could not delete the business.');
      } else {
        toast.success('Business deleted', {
          description: 'Its listings were removed from the directory.',
        });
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
            <Building2 className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Business portfolio
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            {businesses.length} of {maxBusinesses} business slots used
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Each business gets its own public profile, products, services and contact channels.
            Switch the active business to focus the rest of the console.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-signal text-xs">
          <Plus className="h-3.5 w-3.5" />
          New business
        </button>
      </div>

      {businesses.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="Create your first business"
          message="A business profile is the anchor for everything else: products, services, contact details and your public page."
          action={
            <button type="button" onClick={openCreate} className="btn btn-signal text-xs">
              <Plus className="h-3.5 w-3.5" />
              Start a profile
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {businesses.map((business) => {
            const category = categoryMeta(business.categorySlug);
            const isActive = business.id === activeBizId;
            return (
              <div
                key={business.id}
                className={`panel relative overflow-hidden p-5 transition-colors ${
                  isActive ? 'border-[var(--nova-cyan)]/45' : ''
                }`}
              >
                {isActive ? (
                  <span className="absolute right-4 top-4 chip chip-cyan text-[0.54rem]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--nova-cyan)]" />
                    Active context
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSwitch(business.id)}
                    className="absolute right-4 top-4 rounded-full border border-[var(--nova-line-strong)] px-2 py-0.5 text-[0.54rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                  >
                    Make active
                  </button>
                )}

                <div className="flex items-start gap-3.5">
                  <Monogram name={business.name} categorySlug={business.categorySlug} size="md" />
                  <div className="min-w-0 pr-20">
                    <h2 className="truncate font-display text-lg font-semibold leading-tight text-[var(--nova-text)]">
                      {business.name}
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[var(--nova-muted)]">
                      <CategoryIcon icon={category.icon} className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                      {category.label}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[0.66rem] text-[var(--nova-faint)]">
                      <MapPin className="h-3 w-3" />
                      {[business.locality, business.city, business.region].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <StatusPill status={business.status} />
                  {business.verifiedBadge ? (
                    <span className="chip chip-lime text-[0.54rem]">
                      <BadgeCheck className="h-3 w-3" /> Verified
                    </span>
                  ) : null}
                  {business.isFeatured ? (
                    <span className="chip chip-solar text-[0.54rem]">
                      <Sparkles className="h-3 w-3" /> Featured
                    </span>
                  ) : null}
                  {business.possibleDuplicate ? (
                    <span className="chip chip-rose text-[0.54rem]">Duplicate check</span>
                  ) : null}
                </div>

                <p className="mt-3 line-clamp-2 min-h-[2.4rem] text-[0.76rem] leading-relaxed text-[var(--nova-muted)]">
                  {business.description || 'No description yet.'}
                </p>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Products', value: productCounts[business.id] ?? 0 },
                    { label: 'Services', value: serviceCounts[business.id] ?? 0 },
                    { label: 'Since', value: new Date(business.createdAt).getFullYear() },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-2.5 py-2"
                    >
                      <p className="font-display text-sm font-semibold text-[var(--nova-text)]">
                        {stat.value}
                      </p>
                      <p className="text-[0.5rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--nova-line)] pt-3">
                  <span className="inline-flex items-center gap-1.5 truncate text-[0.64rem] text-[var(--nova-faint)]">
                    <MessageCircle className="h-3 w-3 text-[#1fbe5b]" />
                    {business.whatsappNumber}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/business/${business.slug}`}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                      aria-label={`Open public profile for ${business.name}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(business)}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                      aria-label={`Edit ${business.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPauseTarget(business)}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-solar)] hover:text-[var(--nova-solar)]"
                      aria-label={
                        business.status === 'SUSPENDED'
                          ? `Reactivate ${business.name}`
                          : `Pause ${business.name}`
                      }
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(business)}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]"
                      aria-label={`Delete ${business.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-[0.56rem] text-[var(--nova-faint)]">
                  Added {formatDate(business.createdAt)} ·{' '}
                  <Link href={`/business/${business.slug}`} className="hover:text-[var(--nova-cyan)]">
                    /business/{business.slug}
                    <ArrowUpRight className="ml-0.5 inline h-2.5 w-2.5" />
                  </Link>
                </p>
              </div>
            );
          })}

          {!atLimit ? (
            <button
              type="button"
              onClick={openCreate}
              className="group flex min-h-[16rem] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] p-6 text-center transition-colors hover:border-[var(--nova-cyan)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)] transition-transform group-hover:scale-110">
                <Plus className="h-6 w-6" />
              </span>
              <span className="mt-3 font-display text-sm font-semibold text-[var(--nova-text)]">
                Add another business
              </span>
              <span className="mt-1 text-[0.7rem] text-[var(--nova-muted)]">
                {maxBusinesses - businesses.length} slot
                {maxBusinesses - businesses.length === 1 ? '' : 's'} left on {maxBusinesses === 3 ? 'the free plan' : 'your plan'}
              </span>
            </button>
          ) : null}
        </div>
      )}

      {/* Create / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'New business'}
        description={
          editing
            ? 'Changes appear on your public profile immediately. Your URL stays stable.'
            : 'This creates a live public profile. You can add products and services right after.'
        }
        size="lg"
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
              form="business-form"
              className="btn btn-solar text-xs"
              disabled={busy}
            >
              {busy ? 'Saving…' : editing ? 'Save changes' : 'Create business'}
            </button>
          </>
        }
      >
        <form id="business-form" onSubmit={save} noValidate className="space-y-3.5">
          {error ? (
            <div role="alert" className="rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.74rem] text-[var(--nova-rose)]">
              {error}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-name" className="field-label">
                Business name
              </label>
              <input
                id="biz-name"
                value={form.name}
                onChange={(event) => patch({ name: event.target.value })}
                className={fieldClass(Boolean(fieldErrors.name))}
                aria-invalid={Boolean(fieldErrors.name) || undefined}
                placeholder="e.g. Kribi Ocean Fresh"
                required
              />
              <FieldMessage>{fieldErrors.name}</FieldMessage>
            </div>
            <div>
              <label htmlFor="biz-category" className="field-label">
                Sector
              </label>
              <Combobox
                id="biz-category"
                value={form.categorySlug}
                onChange={(value) => patch({ categorySlug: value })}
                options={CATEGORY_META.map((category) => ({
                  value: category.slug,
                  label: category.label,
                  hint: category.short,
                  keywords: category.blurb,
                }))}
                placeholder="Search a sector…"
                allowCustom={false}
                emptyHint="No sector matches. Pick the closest activity so buyers can find you."
              />
            </div>
          </div>

          <div>
            <label htmlFor="biz-description" className="field-label">
              Description
            </label>
            <textarea
              id="biz-description"
              value={form.description}
              onChange={(event) => patch({ description: event.target.value })}
              rows={3}
              maxLength={4000}
              className="field resize-y"
              placeholder="What you sell, who you serve, and what makes you different."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="biz-type" className="field-label">
                Offers
              </label>
              <Combobox
                id="biz-type"
                value={form.businessType}
                onChange={(value) =>
                  patch({ businessType: (value || 'both') as BusinessForm['businessType'] })
                }
                options={[
                  { value: 'both', label: 'Products & services' },
                  { value: 'product', label: 'Products' },
                  { value: 'service', label: 'Services' },
                ]}
                placeholder="Select or type offer type"
                allowCustom
              />
            </div>
            <div>
              <label htmlFor="biz-region" className="field-label">
                Region
              </label>
              <Combobox
                id="biz-region"
                value={form.region}
                onChange={(value) => patch({ region: value })}
                options={CAMEROON_REGIONS.map((region) => ({ value: region, label: region }))}
                placeholder="Select or type a region"
                allowCustom
                emptyHint="Keep typing to use your own region."
              />
            </div>
            <div>
              <label htmlFor="biz-city" className="field-label">
                City / town
              </label>
              <Combobox
                id="biz-city"
                value={form.city}
                onChange={(value) => patch({ city: value })}
                options={cityOptions.map((city) => ({
                  value: city.name,
                  label: city.name,
                  hint: city.region,
                }))}
                placeholder="Any town in Cameroon"
                icon={<MapPin className="h-4 w-4" />}
                allowCustom
                required
                invalid={Boolean(fieldErrors.city)}
                emptyHint="Is your town missing? Keep typing — your own town name is accepted."
              />
              <FieldMessage>{fieldErrors.city}</FieldMessage>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-locality" className="field-label">
                Neighbourhood
              </label>
              <input
                id="biz-locality"
                value={form.locality}
                onChange={(event) => patch({ locality: event.target.value })}
                className="field"
                placeholder="e.g. Bonapriso"
              />
            </div>
            <div>
              <label htmlFor="biz-address" className="field-label">
                Street address
              </label>
              <input
                id="biz-address"
                value={form.address}
                onChange={(event) => patch({ address: event.target.value })}
                className="field"
                placeholder="Optional landmark"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-whatsapp" className="field-label">
                WhatsApp number
              </label>
              <input
                id="biz-whatsapp"
                value={form.whatsappNumber}
                onChange={(event) => patch({ whatsappNumber: event.target.value })}
                className={fieldClass(Boolean(fieldErrors.whatsapp))}
                aria-invalid={Boolean(fieldErrors.whatsapp) || undefined}
                placeholder="+237 6 50 00 00 00"
                required
              />
              <FieldMessage>{fieldErrors.whatsapp}</FieldMessage>
            </div>
            <div>
              <label htmlFor="biz-phone" className="field-label">
                Phone (optional)
              </label>
              <input
                id="biz-phone"
                value={form.phone}
                onChange={(event) => patch({ phone: event.target.value })}
                className="field"
                placeholder="+237 6 50 00 00 00"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-email" className="field-label">
                Email (optional)
              </label>
              <input
                id="biz-email"
                type="email"
                value={form.email}
                onChange={(event) => patch({ email: event.target.value })}
                className={fieldClass(Boolean(fieldErrors.email))}
                aria-invalid={Boolean(fieldErrors.email) || undefined}
                placeholder="hello@business.cm"
              />
              <FieldMessage>{fieldErrors.email}</FieldMessage>
            </div>
            <div>
              <label htmlFor="biz-website" className="field-label">
                Website (optional)
              </label>
              <input
                id="biz-website"
                value={form.website}
                onChange={(event) => patch({ website: event.target.value })}
                className="field"
                placeholder="https://"
              />
            </div>
          </div>

          {editing ? (
            <p className="inline-flex items-start gap-1.5 text-[0.64rem] text-[var(--nova-faint)]">
              <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-lime)]" />
              Public URL remains /business/{editing.slug} so existing links keep working.
            </p>
          ) : null}
        </form>
      </Modal>

      {/* Pause / resume confirm */}
      <ConfirmDialog
        open={Boolean(pauseTarget)}
        onClose={() => setPauseTarget(null)}
        title={pauseTarget?.status === 'SUSPENDED' ? 'Reactivate profile?' : 'Pause this profile?'}
        message={
          pauseTarget?.status === 'SUSPENDED'
            ? `'${pauseTarget?.name}' will become visible in the public directory again.`
            : `'${pauseTarget?.name}' will be hidden from public discovery. Your listings and data are kept and you can reactivate at any time.`
        }
        confirmLabel={pauseTarget?.status === 'SUSPENDED' ? 'Reactivate' : 'Pause profile'}
        busy={busy}
        onConfirm={() => pauseTarget && toggleVisibility(pauseTarget)}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this business permanently?"
        message={`This removes '${deleteTarget?.name}', its products, services and analytics from ERNEXIA. This cannot be undone.`}
        confirmLabel="Delete permanently"
        busy={busy}
        onConfirm={confirmDelete}
      />

      {atLimit ? (
        <div className="rounded-2xl border border-[var(--nova-solar)]/25 bg-[var(--nova-solar)]/8 p-4">
          <p className="inline-flex items-center gap-2 text-[0.78rem] font-bold text-[var(--nova-text)]">
            <Ban className="h-4 w-4 text-[var(--nova-solar)]" />
            You have used every business slot on {maxBusinesses === 3 ? 'the free plan' : 'your plan'}
          </p>
          <p className="mt-1 text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
            Nothing is hidden or deleted. To publish another business, upgrade for more capacity.
          </p>
        </div>
      ) : null}
    </div>
  );
}
