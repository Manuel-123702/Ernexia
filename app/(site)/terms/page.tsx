import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText, ShieldCheck } from 'lucide-react';
import { ADMIN_CONTACT } from '@/lib/auth/admin-auth';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms that govern use of the ERNEXIA business discovery platform, seller accounts, listings and paid plans.',
};

const SECTIONS = [
  {
    title: '1. Who we are and what this is',
    body: [
      'ERNEXIA is a business discovery platform that indexes businesses, products and services in Cameroon and connects visitors to sellers through the contact details published on each profile.',
      'ERNEXIA is not a party to any transaction between a buyer and a seller. We do not process orders, hold funds, guarantee delivery, or mediate commercial disputes.',
    ],
  },
  {
    title: '2. Accounts',
    body: [
      'You must provide accurate information when creating an account. You are responsible for safeguarding your credentials and for all activity under your account.',
      'You must be legally able to enter into contracts in your jurisdiction. Accounts may be suspended for fraud, impersonation, abuse, or repeated publication of false information.',
    ],
  },
  {
    title: '3. Listings and content standards',
    body: [
      'You retain ownership of the content you publish. By publishing, you grant ERNEXIA a non-exclusive licence to display, format and promote that content within the platform and its discovery surfaces.',
      'Listings must describe a real business, product or service. Prohibited content includes illegal goods or services, deceptive claims, counterfeit products, malware, and content that infringes another party’s rights.',
      'We may edit, label, hide or remove listings that breach these terms or that we reasonably believe mislead the public.',
    ],
  },
  {
    title: '4. Editorial profiles and third-party data',
    body: [
      'Some profiles are compiled editorially from public sources. They display a source link and a review date. Editorial inclusion is not an endorsement and is not sold.',
      'If you own a business with an editorial profile, you may contact us to claim, correct or remove it, subject to verification.',
    ],
  },
  {
    title: '5. Plans, billing and refunds',
    body: [
      'The free plan is provided at no charge and includes the limits shown on the pricing page. Paid plans raise those limits and may add placement or analytics features.',
      'Paid plans activate only after a verified payment confirmation from the configured payment provider. Prices are shown in XAF and may change with notice before your next renewal.',
      'Unless required by applicable law or expressly stated at purchase, fees are non-refundable. You may cancel at any time; access continues until the end of the paid period.',
    ],
  },
  {
    title: '6. Acceptable use',
    body: [
      'You may not scrape the platform at scale, attempt to bypass access controls, interfere with other users, send spam through contact details, or use the platform to harass any person.',
      'Automated access is permitted only through interfaces we explicitly publish or authorise.',
    ],
  },
  {
    title: '7. Disclaimers and liability',
    body: [
      'The platform is provided on an “as is” and “as available” basis. We do not warrant uninterrupted availability or the accuracy, completeness or quality of any listing.',
      'To the maximum extent permitted by law, ERNEXIA is not liable for indirect or consequential losses, lost profits, or losses arising from dealings between users. Nothing in these terms limits liability that cannot be limited by law.',
    ],
  },
  {
    title: '8. Changes and governing law',
    body: [
      'We may update these terms as the platform evolves. Material changes will be announced on the platform before taking effect. Continued use after the effective date constitutes acceptance.',
      'These terms are governed by the laws of the Republic of Cameroon. Disputes are subject to the competent courts of Cameroon, without prejudice to mandatory consumer protections.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-blue left-[10%] top-0 h-64 w-64 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-30" />
        </div>
        <div className="nova-container">
          <span className="eyebrow">
            <FileText className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Legal
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
            Effective 14 November 2026
          </p>
        </div>
      </section>

      <div className="nova-container grid gap-6 lg:grid-cols-[0.7fr_0.3fr]">
        <article className="space-y-6">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-lg font-semibold text-[var(--nova-text)]">
                {section.title}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-2 text-[0.84rem] leading-relaxed text-[var(--nova-muted)]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5">
            <p className="text-sm font-bold text-[var(--nova-text)]">Questions about these terms?</p>
            <p className="mt-1 text-[0.8rem] text-[var(--nova-muted)]">
              Write to{' '}
              <a href={`mailto:${ADMIN_CONTACT.email}`} className="font-semibold text-[var(--nova-cyan)]">
                {ADMIN_CONTACT.email}
              </a>{' '}
              or use the{' '}
              <Link href="/contact" className="font-semibold text-[var(--nova-cyan)]">
                contact page
              </Link>
              .
            </p>
          </div>
        </article>

        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-4">
            <p className="inline-flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
              Related
            </p>
            <div className="mt-2 space-y-1">
              {[
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Contact', href: '/contact' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-2 py-1.5 text-[0.78rem] font-semibold text-[var(--nova-muted)] transition-colors hover:bg-[var(--nova-panel-2)] hover:text-[var(--nova-cyan)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
