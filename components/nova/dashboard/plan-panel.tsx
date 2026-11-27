'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CreditCard,
  Loader2,
  Minus,
  Receipt,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { StatusPill } from '@/components/nova/dashboard/primitives';
import { formatDate, formatXAF } from '@/lib/format';
import type { PlanView } from '@/lib/data/plans';
import type { SellerData } from '@/components/nova/dashboard/types';

const COMPARISON: { label: string; key: keyof PlanView | 'none'; type: 'text' | 'bool' }[] = [
  { label: 'Businesses', key: 'maxBusinesses', type: 'text' },
  { label: 'Products per business', key: 'maxProducts', type: 'text' },
  { label: 'Services per business', key: 'maxServices', type: 'text' },
  { label: 'Advanced analytics', key: 'advancedAnalytics', type: 'bool' },
  { label: 'Featured placement eligibility', key: 'featuredEligible', type: 'bool' },
];

export function PlanPanel({
  data,
  plans,
  onRefresh,
}: {
  data: SellerData;
  plans: PlanView[];
  onRefresh: () => Promise<void>;
}) {
  const router = useRouter();
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [pending, setPending] = useState<string | null>(null);

  const current = plans.find((plan) => plan.code === data.planCode);

  async function choose(plan: PlanView) {
    if (plan.code === data.planCode) {
      toast.info('This is your current plan');
      return;
    }
    if (plan.priceMonthly === 0) {
      toast.info('Free is the starting plan', {
        description: 'You are already on a paid tier. Contact support to discuss downgrades.',
      });
      return;
    }
    setPending(plan.code);
    try {
      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode: plan.code, interval, itemType: 'SUBSCRIPTION' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(payload.message ?? 'Could not start checkout.');
        return;
      }
      toast.success('Payment order created', {
        description: 'Your plan activates only after the provider confirms payment.',
      });
      await onRefresh();
      router.push(payload.checkoutUrl ?? `/checkout/${payload.orderId}`);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Rocket className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Capacity &amp; billing
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
            You are on{' '}
            <span className="text-aurora">{current?.name ?? data.planName}</span>
          </h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
            Plans raise listing capacity, unlock advanced analytics and make your business eligible
            for featured placement. Payment is confirmed by the provider webhook — never by the
            browser.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--nova-line)] p-0.5">
          {(['monthly', 'yearly'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setInterval(option)}
              className={`rounded-lg px-3 py-1.5 text-[0.68rem] font-bold capitalize ${
                interval === option
                  ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                  : 'text-[var(--nova-faint)]'
              }`}
            >
              {option}
              {option === 'yearly' ? (
                <span className="ml-1 text-[0.54rem] font-bold uppercase tracking-[0.08em] text-[var(--nova-lime)]">
                  save
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.code === data.planCode;
          const price = interval === 'yearly' ? plan.priceYearly : plan.priceMonthly;
          const popular = plan.isPopular;
          return (
            <div
              key={plan.code}
              className={`panel relative flex flex-col overflow-hidden p-5 ${
                isCurrent ? 'border-[var(--nova-cyan)]/50' : ''
              }`}
            >
              {popular ? (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1"
                  style={{ background: 'linear-gradient(90deg,#3FE0FF,#B06BFF,#FF9A1F)' }}
                />
              ) : null}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
                    {plan.name}
                  </p>
                  <p className="mt-0.5 text-[0.68rem] leading-snug text-[var(--nova-muted)]">
                    {plan.description}
                  </p>
                </div>
                {isCurrent ? (
                  <span className="chip chip-cyan shrink-0">Current</span>
                ) : popular ? (
                  <span className="chip chip-solar shrink-0">
                    <Sparkles className="h-3 w-3" />
                    Popular
                  </span>
                ) : null}
              </div>

              <div className="mt-4">
                <p className="font-display text-2xl font-semibold leading-none text-[var(--nova-text)]">
                  {price === 0 ? 'Free' : formatXAF(price)}
                </p>
                <p className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  {price === 0 ? 'forever' : `per ${interval === 'yearly' ? 'year' : 'month'}`}
                </p>
              </div>

              <div className="mt-4 space-y-1.5">
                {plan.features.map((feature) => (
                  <p
                    key={feature}
                    className="inline-flex items-start gap-1.5 text-[0.7rem] leading-snug text-[var(--nova-muted)]"
                  >
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-lime)]" />
                    {feature}
                  </p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => choose(plan)}
                disabled={pending !== null || isCurrent || plan.priceMonthly === 0}
                className={`btn mt-5 w-full text-xs ${
                  isCurrent ? 'btn-ghost' : plan.priceMonthly === 0 ? 'btn-ghost' : 'btn-signal'
                }`}
              >
                {pending === plan.code ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Opening checkout…
                  </>
                ) : isCurrent ? (
                  <>
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Active plan
                  </>
                ) : plan.priceMonthly === 0 ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Included by default
                  </>
                ) : (
                  <>
                    <CreditCard className="h-3.5 w-3.5" />
                    Choose {plan.name}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="panel overflow-hidden">
        <div className="border-b border-[var(--nova-line)] p-5">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Side-by-side
          </p>
          <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
            What changes between tiers
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-[0.72rem]">
            <thead>
              <tr className="border-b border-[var(--nova-line)] text-[0.54rem] uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                <th className="px-5 py-2.5 font-bold">Capability</th>
                {plans.map((plan) => (
                  <th key={plan.code} className="px-3 py-2.5 text-center font-bold">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nova-line)]">
              {COMPARISON.map((row) => (
                <tr key={row.label}>
                  <td className="px-5 py-2.5 font-semibold text-[var(--nova-text)]">{row.label}</td>
                  {plans.map((plan) => {
                    const value = plan[row.key as keyof PlanView];
                    return (
                      <td key={plan.code} className="px-3 py-2.5 text-center text-[var(--nova-muted)]">
                        {row.type === 'bool' ? (
                          value ? (
                            <Check className="mx-auto h-3.5 w-3.5 text-[var(--nova-lime)]" />
                          ) : (
                            <Minus className="mx-auto h-3.5 w-3.5 text-[var(--nova-faint)]" />
                          )
                        ) : (
                          String(value)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            Subscription
          </p>
          {data.subscription ? (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[0.74rem] text-[var(--nova-muted)]">Status</span>
                <StatusPill status={data.subscription.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[0.74rem] text-[var(--nova-muted)]">Billing interval</span>
                <span className="text-[0.74rem] font-semibold capitalize text-[var(--nova-text)]">
                  {data.subscription.interval}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[0.74rem] text-[var(--nova-muted)]">Started</span>
                <span className="text-[0.74rem] font-semibold text-[var(--nova-text)]">
                  {formatDate(data.subscription.startsAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[0.74rem] text-[var(--nova-muted)]">Renews / expires</span>
                <span className="text-[0.74rem] font-semibold text-[var(--nova-text)]">
                  {data.subscription.expiresAt
                    ? formatDate(data.subscription.expiresAt)
                    : 'No expiry recorded'}
                </span>
              </div>
              <p className="pt-2 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
                Renewal reminders are sent before expiry. If a renewal payment is not confirmed by
                the provider, the account falls back to the free allowance — listings are never
                silently deleted.
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
              <p className="text-[0.76rem] font-semibold text-[var(--nova-text)]">
                No paid subscription on this account
              </p>
              <p className="mt-1 text-[0.68rem] leading-relaxed text-[var(--nova-muted)]">
                You are using the free allowance: {data.maxBusinesses} businesses, {data.maxProducts}{' '}
                products and {data.maxServices} services per business. Upgrade any time — nothing
                existing is lost.
              </p>
            </div>
          )}
        </div>

        <div className="panel overflow-hidden">
          <div className="border-b border-[var(--nova-line)] p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Orders
            </p>
            <h2 className="mt-1 font-display text-base font-semibold text-[var(--nova-text)]">
              Payment history
            </h2>
          </div>
          {data.payments.length === 0 ? (
            <div className="p-5 text-center">
              <Receipt className="mx-auto h-7 w-7 text-[var(--nova-faint)]" />
              <p className="mt-2 text-[0.76rem] font-semibold text-[var(--nova-text)]">
                No payment orders yet
              </p>
              <p className="mt-1 text-[0.68rem] text-[var(--nova-muted)]">
                Orders appear here as soon as you start a checkout.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--nova-line)]">
              {data.payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-[0.74rem] font-semibold text-[var(--nova-text)]">
                      {formatXAF(payment.amount)}
                      <span className="ml-1 font-normal text-[var(--nova-faint)]">
                        · {payment.itemType.toLowerCase()}
                      </span>
                    </p>
                    <p className="truncate text-[0.58rem] text-[var(--nova-faint)]">
                      {payment.orderId} · {formatDate(payment.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusPill status={payment.status} />
                    <a
                      href={`/checkout/${payment.orderId}`}
                      className="rounded-lg border border-[var(--nova-line)] p-1.5 text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
                      aria-label={`Open order ${payment.orderId}`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
