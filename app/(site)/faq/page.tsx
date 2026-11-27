import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, HelpCircle, MessageCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Answers about ERNEXIA accounts, free-plan limits, listing rules, verification, payments, data provenance and coverage.',
};

const GROUPS = [
  {
    title: 'Getting started',
    items: [
      {
        q: 'What is ERNEXIA?',
        a: 'ERNEXIA is a nationwide discovery network for Cameroonian businesses, products and services. Buyers search or browse, open a profile, and contact the seller directly — usually on WhatsApp.',
      },
      {
        q: 'Does it cost anything to join?',
        a: 'No. The free plan includes up to 3 businesses per seller account, with 5 published products and 5 services per business. No card is required.',
      },
      {
        q: 'Do I need a company registration document?',
        a: 'Not to create a free listing. You need a working contact channel and accurate business information. Paid verification and featured placement may require supporting details.',
      },
      {
        q: 'Which regions are supported?',
        a: 'All ten: Centre, Littoral, Ouest, Sud-Ouest, Nord-Ouest, Adamaoua, Nord, Extrême-Nord, Est and Sud. There is no city activation gate — if you are in Cameroon, you can register.',
      },
    ],
  },
  {
    title: 'Listings and limits',
    items: [
      {
        q: 'What counts as a business, product and service?',
        a: 'A business is a distinct commercial identity with its own name and contact. A product is a physical or digital item you sell. A service is work you perform for a client. Each has its own listing entry.',
      },
      {
        q: 'What happens if I reach the free limits?',
        a: 'You can keep the listings you have. To publish more, either archive an existing item or upgrade to a plan with higher capacity. Nothing is silently deleted.',
      },
      {
        q: 'Can I list the same business twice?',
        a: 'No. Duplicate listings are moderated and removed. If you operate multiple genuinely distinct businesses, the free plan allows three.',
      },
      {
        q: 'Can I edit my profile after publishing?',
        a: 'Yes. Business details, products and services are editable from the seller dashboard. Changes to public profiles may be reviewed for accuracy.',
      },
      {
        q: 'How do I claim an editorial profile?',
        a: 'Contact the team with the profile link and proof that you represent the business. Once verified, the profile can be transferred to your seller account.',
      },
    ],
  },
  {
    title: 'Trust, data and moderation',
    items: [
      {
        q: 'Where does the directory data come from?',
        a: 'Every profile links to a public source — an OpenStreetMap record or a verified company website — and displays a review date. Catalogue products and services are activity-level examples, not confirmed per-company stock or prices. Being listed is not a paid ranking.',
      },
      {
        q: 'What does “editorial layer” mean in the interface?',
        a: 'If the live database is unavailable or warming up, ERNEXIA serves a curated fallback so discovery stays online. The interface labels that state explicitly rather than pretending it is live data.',
      },
      {
        q: 'What does the verified badge mean?',
        a: 'It means ERNEXIA has confirmed a business’s identity or contact channel. It is not a guarantee of product quality or commercial conduct.',
      },
      {
        q: 'How do I report a wrong phone number or a closed business?',
        a: 'Use the contact page and include the profile link. Corrections are prioritised. Owners can also update details directly from the seller dashboard.',
      },
      {
        q: 'Do you remove businesses on request?',
        a: 'Yes. Owners can request removal of their profile. Editorial entries may remain if they are of public interest, but we will correct demonstrably false information.',
      },
    ],
  },
  {
    title: 'Payments and upgrades',
    items: [
      {
        q: 'How do paid plans activate?',
        a: 'Checkout creates a payment order with the configured provider. The plan changes only after the provider sends a verified webhook confirming success. A failed or unverified payment leaves the plan unchanged.',
      },
      {
        q: 'Which payment methods are supported?',
        a: 'Mobile Money (MTN/Orange) and card payments are supported where the provider is configured. Available methods are shown at checkout.',
      },
      {
        q: 'Can I cancel or downgrade?',
        a: 'Yes. Downgrades take effect at the end of the current billing period. Your data remains yours; listings over the lower limit can be archived.',
      },
      {
        q: 'Do you take a commission on sales?',
        a: 'No. ERNEXIA does not process or escrow buyer–seller transactions. Contact happens directly, and we take no cut of the conversation or the sale.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-blue left-[12%] top-0 h-72 w-72 opacity-35" />
          <div className="aurora aurora-solar right-[8%] top-16 h-64 w-64 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>
        <div className="nova-container">
          <span className="eyebrow">
            <HelpCircle className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Frequently asked
          </span>
          <h1 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl">
            Clear answers, <span className="text-aurora">no fine print games.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)]">
            Everything about accounts, limits, data provenance and payments. If something is still
            unclear, ask us directly.
          </p>
        </div>
      </section>

      <div className="nova-container grid gap-4 lg:grid-cols-[0.32fr_0.68fr]">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-4">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              On this page
            </p>
            <nav className="mt-2 space-y-1">
              {GROUPS.map((group) => (
                <a
                  key={group.title}
                  href={`#${group.title.toLowerCase().replace(/\s+/g, '-')}`}
                  className="block rounded-lg px-2 py-1.5 text-[0.76rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-cyan)]"
                >
                  {group.title}
                </a>
              ))}
            </nav>
            <div className="mt-4 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
              <p className="text-[0.72rem] font-bold text-[var(--nova-text)]">Still stuck?</p>
              <Link
                href="/contact"
                className="mt-1 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--nova-cyan)]"
              >
                <MessageCircle className="h-3 w-3" />
                Contact the team
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </aside>

        <div className="space-y-8">
          {GROUPS.map((group) => (
            <section
              key={group.title}
              id={group.title.toLowerCase().replace(/\s+/g, '-')}
              aria-labelledby={`${group.title}-heading`}
            >
              <h2
                id={`${group.title}-heading`}
                className="font-display text-xl font-semibold text-[var(--nova-text)]"
              >
                {group.title}
              </h2>
              <div className="mt-3 space-y-2">
                {group.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-4 py-3 open:border-[var(--nova-line-strong)] open:bg-[var(--nova-panel)]"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[0.84rem] font-semibold text-[var(--nova-text)] [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--nova-line)] text-[var(--nova-muted)] transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-2 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
