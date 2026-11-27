'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Crown, ShieldCheck, Sparkles, X } from 'lucide-react';
import { formatXAF } from '@/lib/format';
import type { PlanView } from '@/lib/data/plans';

const MATRIX = [
  { label: 'Businesses per account', key: 'maxBusinesses' },
  { label: 'Products per business', key: 'maxProducts' },
  { label: 'Services per business', key: 'maxServices' },
] as const;

export function PricingPlans({ plans }: { plans: PlanView[] }) {
  const [yearly, setYearly] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-1">
          <button
            type="button"
            onClick={() => setYearly(false)}
            aria-pressed={!yearly}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              !yearly
                ? 'bg-[var(--nova-panel-solid)] text-[var(--nova-text)] shadow'
                : 'text-[var(--nova-muted)]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            aria-pressed={yearly}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              yearly
                ? 'bg-[var(--nova-panel-solid)] text-[var(--nova-text)] shadow'
                : 'text-[var(--nova-muted)]'
            }`}
          >
            Yearly
            <span className="rounded-full bg-[var(--nova-lime)]/15 px-1.5 py-0.5 text-[0.55rem] font-bold text-[var(--nova-lime)]">
              2 months free
            </span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {plans.slice(0, 3).map((plan) => {
          const isFree = plan.priceMonthly === 0;
          const price = yearly ? plan.priceYearly : plan.priceMonthly;
          const popular = plan.isPopular;
          return (
            <div
              key={plan.code}
              className={`relative flex h-full flex-col rounded-2xl border p-6 ${
                popular
                  ? 'border-[var(--nova-solar)]/60 bg-[linear-gradient(160deg,rgba(255,154,31,0.12),rgba(13,19,41,0.65))] shadow-[0_30px_80px_-40px_rgba(255,154,31,0.7)]'
                  : 'border-[var(--nova-line)] bg-[var(--nova-panel-2)]'
              }`}
            >
              {popular ? (
                <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-[#FFB347] via-[#FF9A1F] to-[#FF5F8F] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#140a00]">
                  <Crown className="h-3 w-3" />
                  Recommended
                </span>
              ) : null}

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[var(--nova-muted)]">
                    {plan.name}
                  </p>
                  <p className="mt-1 min-h-[2.2rem] text-[0.72rem] leading-snug text-[var(--nova-faint)]">
                    {plan.description}
                  </p>
                </div>
                {isFree ? <span className="chip chip-lime">Always free</span> : null}
              </div>

              <div className="mt-4 flex items-end gap-1.5">
                <span className="font-display text-4xl font-semibold leading-none text-[var(--nova-text)]">
                  {isFree ? '0' : formatXAF(price).replace('FCFA', '').trim()}
                </span>
                <span className="pb-1 text-[0.7rem] font-semibold text-[var(--nova-faint)]">
                  FCFA {yearly ? '/ year' : '/ month'}
                </span>
              </div>
              <p className="mt-1.5 text-[0.62rem] text-[var(--nova-faint)]">
                {isFree
                  ? 'No card, no expiry, no surprise invoice.'
                  : yearly
                    ? `Equivalent to ${formatXAF(Math.round(plan.priceYearly / 12))} per month.`
                    : `Yearly option ${formatXAF(plan.priceYearly)}.`}
              </p>

              <div className="my-4 h-px bg-[var(--nova-line)]" />

              <div className="grid grid-cols-3 gap-2">
                {MATRIX.map((row) => (
                  <div key={row.label} className="rounded-xl bg-[var(--nova-ink)]/50 p-2 text-center">
                    <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
                      {plan[row.key]}
                    </p>
                    <p className="text-[0.55rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                      {row.label.split(' ')[0]}
                    </p>
                  </div>
                ))}
              </div>

              <ul className="mt-4 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[0.76rem] text-[var(--nova-text-soft)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--nova-lime)]" />
                    {feature}
                  </li>
                ))}
                {!plan.featuredEligible ? (
                  <li className="flex items-start gap-2 text-[0.76rem] text-[var(--nova-faint)]">
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Featured placement not included
                  </li>
                ) : null}
                {!plan.advancedAnalytics ? (
                  <li className="flex items-start gap-2 text-[0.76rem] text-[var(--nova-faint)]">
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Advanced analytics not included
                  </li>
                ) : null}
              </ul>

              <Link
                href={isFree ? '/register' : `/register?plan=${plan.code.toLowerCase()}`}
                className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold ${
                  popular ? 'btn btn-solar' : isFree ? 'btn btn-signal' : 'btn btn-ghost'
                }`}
              >
                {isFree ? 'Start free' : `Choose ${plan.name}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'No fake success',
            body: 'Paid plans only activate after a verified provider webhook — never a simulated checkout.',
          },
          {
            icon: Sparkles,
            title: 'Cancel anytime',
            body: 'Downgrade at the end of a billing period. Your published data stays yours.',
          },
          {
            icon: ArrowRight,
            title: 'Upgrade in-app',
            body: 'Start on free, then upgrade from the seller dashboard when you outgrow the limits.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
              <item.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">{item.title}</p>
              <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
