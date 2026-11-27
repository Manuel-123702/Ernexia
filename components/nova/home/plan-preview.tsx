import Link from 'next/link';
import { ArrowRight, Check, Crown, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/nova/section-heading';
import { Reveal } from '@/components/nova/reveal';
import { formatXAF } from '@/lib/format';
import type { PlanView } from '@/lib/data/plans';

export function PlanPreview({ plans }: { plans: PlanView[] }) {
  return (
    <section className="relative py-16 sm:py-24" aria-labelledby="plans-heading">
      <div className="nova-container">
        <SectionHeading
          eyebrow="Access tiers"
          title={
            <>
              Start free. <span className="text-solar">Scale on your terms.</span>
            </>
          }
          description="Every seller begins on the free plan — three businesses, five products and five services, no card required. Paid tiers exist for operators who outgrow it, and nothing is hidden behind a sales call."
          action={{ label: 'Full pricing', href: '/pricing' }}
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.slice(0, 3).map((plan, index) => {
            const isFree = plan.priceMonthly === 0;
            const popular = plan.isPopular;
            return (
              <Reveal key={plan.code} delay={index * 0.06} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-2xl border p-6 transition-transform duration-300 hover:-translate-y-1 ${
                    popular
                      ? 'border-[var(--nova-solar)]/60 bg-[linear-gradient(160deg,rgba(255,154,31,0.12),rgba(13,19,41,0.6))] shadow-[0_30px_80px_-40px_rgba(255,154,31,0.7)]'
                      : 'border-[var(--nova-line)] bg-[var(--nova-panel-2)]'
                  }`}
                >
                  {popular ? (
                    <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-[#FFB347] via-[#FF9A1F] to-[#FF5F8F] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#140a00] shadow-solar">
                      <Crown className="h-3 w-3" />
                      Most popular
                    </span>
                  ) : null}

                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[var(--nova-muted)]">
                        {plan.name}
                      </p>
                      <p className="mt-1 text-[0.72rem] leading-snug text-[var(--nova-faint)]">
                        {plan.description}
                      </p>
                    </div>
                    {isFree ? <span className="chip chip-lime">Free</span> : null}
                  </div>

                  <div className="mt-5 flex items-end gap-1">
                    <span className="font-display text-3xl font-semibold text-[var(--nova-text)]">
                      {isFree ? '0' : formatXAF(plan.priceMonthly).replace('FCFA', '').trim()}
                    </span>
                    <span className="pb-1 text-[0.7rem] font-semibold text-[var(--nova-faint)]">
                      {isFree ? 'FCFA forever' : `FCFA / month`}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.62rem] text-[var(--nova-faint)]">
                    {plan.priceYearly > 0
                      ? `or ${formatXAF(plan.priceYearly)} billed yearly`
                      : 'No payment method required'}
                  </p>

                  <div className="my-4 h-px bg-[var(--nova-line)]" />

                  <ul className="flex-1 space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-[0.76rem] text-[var(--nova-text-soft)]">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            popular ? 'text-[var(--nova-solar)]' : 'text-[var(--nova-lime)]'
                          }`}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={isFree ? '/register' : `/register?plan=${plan.code.toLowerCase()}`}
                    className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                      popular
                        ? 'btn btn-solar'
                        : isFree
                          ? 'btn btn-signal'
                          : 'btn btn-ghost'
                    }`}
                  >
                    {isFree ? 'Create free account' : `Choose ${plan.name}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-5 inline-flex items-center gap-2 text-[0.68rem] font-semibold text-[var(--nova-faint)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
          Prices are database-driven. Upgrades activate only after a verified payment webhook — never a simulated success.
        </p>
      </div>
    </section>
  );
}
