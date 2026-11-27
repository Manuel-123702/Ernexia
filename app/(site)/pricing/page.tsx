import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, HelpCircle, Sparkles } from 'lucide-react';
import { PricingPlans } from '@/components/nova/pricing/pricing-plans';
import { SectionHeading } from '@/components/nova/section-heading';
import { getPublicPlans } from '@/lib/data/plans';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'ERNEXIA pricing: start free with 3 businesses, 5 products and 5 services. Transparent paid tiers for growing Cameroonian operators.',
};

const FAQ = [
  {
    q: 'What exactly is free?',
    a: 'Three businesses per seller account, with five published products and five published services per business. Profiles, WhatsApp contact links and basic listing analytics are included. No card is required.',
  },
  {
    q: 'When do I need to upgrade?',
    a: 'Only when you add a fourth business or exceed five products/services on a business. Nothing is deleted — you choose what to keep published or you upgrade for more capacity.',
  },
  {
    q: 'How are payments handled?',
    a: 'Mobile Money and card payments are processed by the configured provider. A plan activates only after the provider sends a verified webhook. If verification fails, the plan does not change.',
  },
  {
    q: 'Is there a commission on WhatsApp conversations?',
    a: 'No. ERNEXIA is a discovery layer, not a marketplace escrow. Buyers contact sellers directly and we take no cut of the conversation or the transaction.',
  },
];

export default async function PricingPage() {
  const plans = await getPublicPlans();

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-solar right-[10%] top-0 h-80 w-80 opacity-35" />
          <div className="aurora aurora-cyan left-[6%] top-20 h-72 w-72 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container text-center">
          <span className="eyebrow justify-center">
            <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Access tiers
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl">
            Free where it matters. <span className="text-aurora">Paid when you grow.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--nova-muted)] sm:text-base">
            Every Cameroonian business deserves a discoverable profile. The free plan is a real
            plan, not a trial — and paid tiers are capacity upgrades, not access gates.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="chip chip-lime">3 businesses free</span>
            <span className="chip chip-cyan">5 products + 5 services</span>
            <span className="chip chip-solar">All 10 regions</span>
          </div>
        </div>
      </section>

      <div className="nova-container">
        <PricingPlans plans={plans} />
      </div>

      <section className="nova-container mt-16">
        <SectionHeading
          eyebrow="Questions, answered"
          title={<>Pricing without the fog.</>}
          description="The short version: you can build a real presence for free, and paid upgrades stay honest about what they add."
          action={{ label: 'Full FAQ', href: '/faq' }}
        />
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-cyan)]" />
                <div>
                  <p className="text-sm font-bold text-[var(--nova-text)]">{item.q}</p>
                  <p className="mt-1.5 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="panel mt-8 flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
          <div>
            <p className="font-display text-lg font-semibold text-[var(--nova-text)]">
              Ready to put your business on the map?
            </p>
            <p className="mt-1 text-sm text-[var(--nova-muted)]">
              Create a free seller account in minutes. No card required.
            </p>
          </div>
          <Link href="/register" className="btn btn-solar shrink-0 text-xs">
            Create free account
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
