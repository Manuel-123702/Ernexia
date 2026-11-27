import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Globe2,
  HeartHandshake,
  Layers,
  MessageCircle,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SectionHeading } from '@/components/nova/section-heading';
import { Reveal } from '@/components/nova/reveal';
import { FinalCta } from '@/components/nova/home/final-cta';
import { categorySummary, getPublicDirectory } from '@/lib/data/public';
import { HERO_IMAGES } from '@/lib/constants/imagery';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About',
  description:
    'ERNEXIA is building a nationwide discovery layer for Cameroonian businesses — direct-contact, region-agnostic and honest about its data.',
};

const PRINCIPLES = [
  {
    icon: Globe2,
    title: 'Cameroon-wide, from day one',
    body: 'No city activation list. A business in Maroua or Mundemba has the same right to be discovered as one in Douala.',
  },
  {
    icon: MessageCircle,
    title: 'Conversation over checkout',
    body: 'We connect buyers and sellers, then get out of the way. Direct WhatsApp contact means no commission and no escrow friction.',
  },
  {
    icon: ShieldCheck,
    title: 'Provenance over polish',
    body: 'Editorial profiles cite a public source and review date. Live records say so. Fallback data is labelled as fallback.',
  },
  {
    icon: Layers,
    title: 'Capacity, not gates',
    body: 'The free plan is genuinely useful. Paid tiers raise limits and add placement/analytics — they never hide basic discovery.',
  },
];

const TIMELINE = [
  {
    label: 'The observation',
    title: 'Cameroon’s businesses are legible in person, invisible online.',
    body: 'Word of mouth still moves most commerce, while the average buyer searches online first. The gap is not ambition — it is discoverability.',
  },
  {
    label: 'The design',
    title: 'One national index, two dashboards, zero middlemen.',
    body: 'Sellers manage listings in a focused dashboard. Administrators moderate in a second. Public discovery stays fast, visual and direct.',
  },
  {
    label: 'The commitment',
    title: 'Real data, honest limits, continuous review.',
    body: 'Every directory profile is researched, sourced and dated. Seed data is disclosed. Payments require verified webhooks. Quality is a maintenance practice, not a launch banner.',
  },
];

export default async function AboutPage() {
  const directory = await getPublicDirectory();
  const categories = categorySummary(directory.businesses);
  const covered = categories.filter((category) => category.count > 0).length;

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-blue left-[4%] top-0 h-96 w-96 opacity-35" />
          <div className="aurora aurora-solar right-[6%] top-24 h-72 w-72 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="eyebrow">
                <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
                About ERNEXIA
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.0] text-[var(--nova-text)] sm:text-5xl">
                A discovery layer for the
                <br />
                <span className="text-aurora">economy Cameroon already has.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)] sm:text-base">
                ERNEXIA indexes businesses, products and services across all ten regions, then
                hands the conversation directly to the seller. It is infrastructure for being
                found — not another marketplace that stands between a buyer and a business.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/explore" className="btn btn-signal text-xs">
                  <Compass className="h-3.5 w-3.5" />
                  Explore the index
                </Link>
                <Link href="/contact" className="btn btn-ghost text-xs">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Talk to us
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="holo-frame">
                <div
                  className="relative h-72 overflow-hidden bg-[var(--nova-ink)] sm:h-80"
                  style={{
                    backgroundImage: `linear-gradient(160deg, rgba(6,10,26,0.45), rgba(42,109,255,0.28) 55%, rgba(255,154,31,0.3)), url(${HERO_IMAGES.market})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,15,0.1),rgba(4,6,15,0.85))]" />
                  <div className="absolute inset-x-5 bottom-5">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-white/60">
                      Coverage snapshot
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {[
                        { label: 'Businesses', value: directory.businesses.length },
                        { label: 'Activities', value: covered },
                        { label: 'Regions', value: 10 },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-white/15 bg-black/30 p-2.5 backdrop-blur"
                        >
                          <p className="font-display text-xl font-semibold text-white">{stat.value}</p>
                          <p className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-white/55">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="panel absolute -bottom-6 -left-4 hidden items-center gap-2 p-3 sm:flex">
                <Radar className="h-4 w-4 text-[var(--nova-cyan)]" />
                <span className="text-[0.68rem] font-semibold text-[var(--nova-text-soft)]">
                  Every region. One index.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="nova-container py-12">
        <SectionHeading
          eyebrow="Operating principles"
          title={<>What we optimise for.</>}
          description="Four commitments shape every product decision — and every piece of data shown on this platform."
        />
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <Reveal key={principle.title} delay={index * 0.05}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)] ring-1 ring-[var(--nova-line)]">
                  <principle.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--nova-text)]">
                    {principle.title}
                  </h3>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                    {principle.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="nova-container py-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="eyebrow">
              <HeartHandshake className="h-3.5 w-3.5 text-[var(--nova-plasma)]" />
              Why this exists
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)]">
              The distance between “I make this” and “I can buy this” is too long.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--nova-muted)]">
              ERNEXIA shortens it with structure: a national taxonomy, region-aware discovery,
              editorial standards, and a direct line to the seller. The rest is maintenance.
            </p>
          </div>
          <div className="space-y-3">
            {TIMELINE.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.06}>
                <div className="relative rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--nova-solar)]/15 font-display text-[0.58rem] font-bold text-[var(--nova-solar)]">
                      0{index + 1}
                    </span>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[var(--nova-faint)]">
                      {item.label}
                    </p>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-[var(--nova-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5">
          <p className="text-sm text-[var(--nova-muted)]">
            Want to report inaccurate data, claim a profile, or partner with ERNEXIA?
          </p>
          <div className="flex gap-2">
            <Link href="/contact" className="btn btn-ghost text-xs">
              Contact
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/register" className="btn btn-solar text-xs">
              Join the index
            </Link>
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
