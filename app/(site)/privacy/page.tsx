import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, ShieldCheck } from 'lucide-react';
import { ADMIN_CONTACT } from '@/lib/auth/admin-auth';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How ERNEXIA collects, uses, stores and protects personal data for sellers, visitors and administrators.',
};

const SECTIONS = [
  {
    title: '1. Summary',
    body: [
      'We collect the minimum data needed to operate a business directory: account details for sellers, listing content, contact details you choose to publish, and basic technical logs.',
      'We do not sell personal data. We do not use your WhatsApp conversations with buyers — those happen outside the platform.',
    ],
  },
  {
    title: '2. Data we collect',
    body: [
      'Account data: name, email address, password hash, role and account status. Passwords are stored as salted hashes, never in plain text.',
      'Business data: business names, descriptions, locations, categories, and the products, services and contact channels you publish. Published business contact details are intentionally public.',
      'Payment data: plan, amount, currency, order reference and payment status. Card and Mobile Money credentials are handled by the payment provider and are not stored by ERNEXIA.',
      'Technical data: IP address, browser type, pages requested and timestamps in server logs, used for security, debugging and aggregate traffic analysis.',
    ],
  },
  {
    title: '3. Why we use it',
    body: [
      'To create and secure your account, publish and moderate listings, process plan upgrades, prevent abuse and duplicates, respond to support requests, and understand aggregate platform usage.',
      'Where required, processing is based on performance of a contract (operating your account), legitimate interests (security, fraud prevention, product improvement) or consent (optional communications).',
    ],
  },
  {
    title: '4. Cookies and local storage',
    body: [
      'ERNEXIA uses a small number of essential cookies for authentication and session security. We store your theme preference (dark or light) in browser storage.',
      'We do not run third-party advertising trackers. If analytics are introduced, they will be documented here before activation.',
    ],
  },
  {
    title: '5. Sharing and processors',
    body: [
      'We share data with service providers strictly necessary to run the platform: managed PostgreSQL hosting (Neon), application hosting, and payment processing for paid plans.',
      'We may disclose data where required by law, to protect the rights and safety of users, or during a corporate restructuring. We do not sell or rent personal data.',
    ],
  },
  {
    title: '6. Retention',
    body: [
      'Account and listing data are retained while your account is active and for a reasonable period afterwards to handle disputes and legal obligations. Payment records are retained as required by applicable financial rules.',
      'Server logs are kept for a short operational window unless needed to investigate a security incident.',
    ],
  },
  {
    title: '7. Your rights',
    body: [
      'Subject to applicable law, you may request access to your personal data, correction of inaccurate data, deletion of your account, restriction of processing, or a portable copy of the data you provided.',
      'To exercise a right, contact us using the details below. We may need to verify your identity. You may also lodge a complaint with the competent data protection authority in Cameroon.',
    ],
  },
  {
    title: '8. Security and international transfers',
    body: [
      'We use HTTPS in transit, hashed passwords, role-based access control and server-side authorisation checks for sensitive operations. No system is perfectly secure; report suspected issues immediately.',
      'Our infrastructure providers may process data outside Cameroon. Where this happens, we rely on contractual safeguards and choose providers with recognised security practices.',
    ],
  },
  {
    title: '9. Children',
    body: [
      'ERNEXIA is a business platform and is not directed at children. Accounts are intended for people aged 18 or older. If we learn that a child has created an account, we will remove it.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-plasma right-[12%] top-0 h-64 w-64 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-30" />
        </div>
        <div className="nova-container">
          <span className="eyebrow">
            <Lock className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Legal
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-4xl">
            Privacy Policy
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
            <p className="text-sm font-bold text-[var(--nova-text)]">Privacy contact</p>
            <p className="mt-1 text-[0.8rem] text-[var(--nova-muted)]">
              Email{' '}
              <a href={`mailto:${ADMIN_CONTACT.email}`} className="font-semibold text-[var(--nova-cyan)]">
                {ADMIN_CONTACT.email}
              </a>{' '}
              with the subject “Privacy request”. We respond within a reasonable period after
              verifying your identity.
            </p>
          </div>
        </article>

        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-4">
            <p className="inline-flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
              At a glance
            </p>
            <ul className="mt-2 space-y-1.5 text-[0.74rem] text-[var(--nova-muted)]">
              <li>No sale of personal data</li>
              <li>Passwords stored as hashes</li>
              <li>No advertising trackers</li>
              <li>Published contact details are public</li>
              <li>Card data handled by the provider</li>
            </ul>
            <div className="mt-3 space-y-1 border-t border-[var(--nova-line)] pt-3">
              {[
                { label: 'Terms of Service', href: '/terms' },
                { label: 'FAQ', href: '/faq' },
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
