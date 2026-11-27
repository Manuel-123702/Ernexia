import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  MessageCircle,
  PackagePlus,
  Radar as RadarIcon,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { Reveal } from '@/components/nova/reveal';

const STEPS = [
  {
    number: '01',
    icon: RadarIcon,
    title: 'Discover',
    description:
      'Search by business, product, service, city or region. Browse the thirty business activities or the full national directory.',
    points: ['Command search (⌘K)', 'Region + activity filters', '30 activities'],
    href: '/explore',
    cta: 'Explore the directory',
    accent: 'var(--nova-cyan)',
  },
  {
    number: '02',
    icon: MessageCircle,
    title: 'Connect',
    description:
      'Every profile carries the contact channels published in its public source — a phone line, a website, or WhatsApp where the business lists one.',
    points: ['Phone & website links', 'WhatsApp where published', 'Zero contact fees'],
    href: '/business/cfao-mobility-cameroun-douala',
    cta: 'See a live profile',
    accent: 'var(--nova-lime)',
  },
  {
    number: '03',
    icon: Rocket,
    title: 'Grow',
    description:
      'Sellers publish products and services, watch real listing analytics, and upgrade only when the free plan stops fitting.',
    points: ['3 businesses free', '5 products + 5 services', 'Upgrade when ready'],
    href: '/register',
    cta: 'Open a seller account',
    accent: 'var(--nova-solar)',
  },
];

export function SignalFlow() {
  return (
    <section className="relative py-16 sm:py-24" aria-labelledby="flow-heading">
      <div className="nova-container">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <Reveal>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
              The signal flow
            </span>
            <h2
              id="flow-heading"
              className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)] sm:text-4xl"
            >
              Three moves from <span className="text-solar">stranger</span> to{' '}
              <span className="text-aurora">customer.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--nova-muted)]">
              ERNEXIA is not a marketplace that holds your money. It is a discovery layer that
              removes the distance between a Cameroonian business and the person looking for it.
            </p>

            <div className="mt-6 space-y-2">
              {[
                { icon: BadgeCheck, text: 'Free plan includes 3 businesses, 5 products, 5 services' },
                { icon: PackagePlus, text: 'Self-serve listing management in the seller dashboard' },
                { icon: Sparkles, text: 'Transparent paid upgrades, no dark patterns' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2.5 text-[0.76rem] text-[var(--nova-text-soft)]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--nova-panel-2)] text-[var(--nova-cyan)] ring-1 ring-[var(--nova-line)]">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  {item.text}
                </div>
              ))}
            </div>

            <Link href="/pricing" className="btn btn-signal mt-6 text-xs">
              Compare plans
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="relative">
            <div
              aria-hidden
              className="absolute left-[1.65rem] top-6 hidden h-[calc(100%-3rem)] w-px bg-gradient-to-b from-[var(--nova-cyan)] via-[var(--nova-plasma)] to-[var(--nova-solar)] opacity-40 sm:block"
            />
            <div className="space-y-3">
              {STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.08}>
                  <div className="group relative flex gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 transition-colors hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)] sm:p-5">
                    <div className="relative shrink-0">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-ink)]"
                        style={{ color: step.accent }}
                      >
                        <step.icon className="h-5 w-5" />
                      </span>
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--nova-panel-solid)] font-display text-[0.55rem] font-bold text-[var(--nova-faint)] ring-1 ring-[var(--nova-line)]">
                        {step.number}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[var(--nova-text)]">
                          {step.title}
                        </h3>
                        <Link
                          href={step.href}
                          className="inline-flex shrink-0 items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-cyan)]"
                        >
                          {step.cta}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mt-1 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                        {step.description}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {step.points.map((point) => (
                          <span key={point} className="chip text-[0.62rem]">
                            {point}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
