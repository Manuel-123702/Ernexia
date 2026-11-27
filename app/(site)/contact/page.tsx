import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactForm } from '@/components/nova/contact-form';
import { ADMIN_CONTACT } from '@/lib/auth/admin-auth';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact the ERNEXIA team about listings, claims, corrections, partnerships, billing or accessibility.',
};

const CHANNELS = [
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    value: ADMIN_CONTACT.phone1,
    href: `https://wa.me/${ADMIN_CONTACT.phone1.replace(/\D/g, '')}?text=${encodeURIComponent(
      'Hello ERNEXIA team, I have a question.',
    )}`,
    note: 'Fastest for listing and claim questions.',
    external: true,
    tone: 'text-[#1fbe5b] bg-[#25D366]/12',
  },
  {
    icon: Mail,
    label: 'Email',
    value: ADMIN_CONTACT.email,
    href: `mailto:${ADMIN_CONTACT.email}`,
    note: 'Best for detailed or documented requests.',
    external: false,
    tone: 'text-[var(--nova-cyan)] bg-[var(--nova-blue)]/12',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: ADMIN_CONTACT.phone1,
    href: `tel:${ADMIN_CONTACT.phone1}`,
    note: 'Monday to Saturday, business hours.',
    external: false,
    tone: 'text-[var(--nova-solar)] bg-[var(--nova-solar)]/12',
  },
];

export default function ContactPage() {
  return (
    <div className="pb-10">
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-cyan left-[8%] top-0 h-72 w-72 opacity-35" />
          <div className="aurora aurora-plasma right-[10%] top-10 h-64 w-64 opacity-30" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <span className="eyebrow">
            <MessageCircle className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
            Contact
          </span>
          <h1 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl">
            Tell us what needs to <span className="text-aurora">reach the right people.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--nova-muted)]">
            Claim a profile, correct an outdated listing, report a bug or explore a partnership.
            A human reads every message.
          </p>
        </div>
      </section>

      <div className="nova-container grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <ContactForm recipient={ADMIN_CONTACT.email} />

        <div className="space-y-3">
          {CHANNELS.map((channel) => (
            <a
              key={channel.label}
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
              className="group flex items-start gap-3 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 transition-colors hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${channel.tone}`}>
                <channel.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                  {channel.label}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[var(--nova-text)] group-hover:text-[var(--nova-cyan)]">
                  {channel.value}
                </p>
                <p className="mt-0.5 text-[0.7rem] text-[var(--nova-muted)]">{channel.note}</p>
              </div>
            </a>
          ))}

          <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-plasma)]/12 text-[var(--nova-plasma)]">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                  Coverage
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--nova-text)]">
                  All 10 regions of Cameroon
                </p>
                <p className="mt-0.5 text-[0.7rem] text-[var(--nova-muted)]">
                  Operating from Douala, serving the national directory.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                  Response time
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--nova-text)]">
                  Usually within 1–2 business days
                </p>
                <p className="mt-0.5 text-[0.7rem] text-[var(--nova-muted)]">
                  Profile corrections are prioritised over general enquiries.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 text-[0.7rem] leading-relaxed text-[var(--nova-muted)]">
            <p className="font-bold text-[var(--nova-text)]">Reporting a listing?</p>
            <p className="mt-1">
              Include the business name and profile link. If you are the owner, tell us which
              contact channel is currently correct so we can verify the change.
            </p>
            <Link href="/explore" className="mt-2 inline-block font-semibold text-[var(--nova-cyan)]">
              Find the profile →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
