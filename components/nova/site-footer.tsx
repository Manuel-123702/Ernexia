'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
} from '@/components/nova/social-icons';
import {
  ABOUT_HREF,
  CATEGORIES_HREF,
  CONTACT_HREF,
  EXPLORE_HREF,
  FAQ_HREF,
  LOGIN_HREF,
  PRICING_HREF,
  PRIVACY_HREF,
  REGISTER_HREF,
  TERMS_HREF,
} from '@/lib/navigation';
import { ADMIN_CONTACT } from '@/lib/auth/admin-auth';
import { Marquee } from '@/components/nova/marquee';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import type { MessageKey } from '@/lib/i18n';

function WhatsAppGlyph({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const COLUMNS: {
  title: MessageKey;
  links: { label: MessageKey; href: string }[];
}[] = [
  {
    title: 'footer.discover',
    links: [
      { label: 'footer.exploreLink', href: EXPLORE_HREF },
      { label: 'footer.categoriesLink', href: CATEGORIES_HREF },
      { label: 'footer.featuredLink', href: `${EXPLORE_HREF}?filter=featured` },
      { label: 'footer.pricingLink', href: PRICING_HREF },
    ],
  },
  {
    title: 'footer.company',
    links: [
      { label: 'footer.aboutLink', href: ABOUT_HREF },
      { label: 'footer.contactLink', href: CONTACT_HREF },
      { label: 'footer.faqLink', href: FAQ_HREF },
      { label: 'footer.registerLink', href: REGISTER_HREF },
    ],
  },
  {
    title: 'footer.legal',
    links: [
      { label: 'footer.termsLink', href: TERMS_HREF },
      { label: 'footer.privacyLink', href: PRIVACY_HREF },
      { label: 'footer.loginLink', href: LOGIN_HREF },
      { label: 'footer.adminLink', href: '/admin/login' },
    ],
  },
];

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[var(--nova-line)] bg-[var(--nova-ink)]/60">
      <div className="pointer-events-none absolute inset-0">
        <div className="aurora aurora-blue -left-20 top-0 h-72 w-72 opacity-40" />
        <div className="aurora aurora-solar -right-20 bottom-0 h-72 w-72 opacity-30" />
      </div>

      <div className="relative border-b border-[var(--nova-line)] py-5">
        <Marquee
          items={[
            'Douala',
            'Yaoundé',
            'Bafoussam',
            'Bamenda',
            'Buea',
            'Limbe',
            'Garoua',
            'Maroua',
            'Ngaoundéré',
            'Bertoua',
            'Kribi',
            'Ebolowa',
            'Dschang',
            'Kumbo',
            'Edéa',
          ]}
        />
      </div>

      <div className="nova-container relative py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" className="inline-block transition-transform hover:scale-105">
              <img src="/logo.png" alt="ERNEXIA" className="h-11 w-auto object-contain sm:h-12" />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-[var(--nova-muted)]">
              {t('footer.blurb')}
            </p>
            <p className="mt-3 font-display text-sm font-semibold text-[var(--nova-solar)]">
              {t('footer.tagline')}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href={`https://wa.me/${ADMIN_CONTACT.phone1.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('chat.whatsappAria')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:scale-110 active:scale-95 shadow-sm shadow-[#25D366]/30"
              >
                <WhatsAppIcon className="h-8 w-8" />
              </a>
              <a
                href="https://facebook.com"
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:scale-110 active:scale-95 shadow-sm shadow-[#1877F2]/30"
              >
                <FacebookIcon className="h-8 w-8" />
              </a>
              <a
                href="https://instagram.com"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:scale-110 active:scale-95 shadow-sm shadow-[#E1306C]/30"
              >
                <InstagramIcon className="h-8 w-8" />
              </a>
              <a
                href="https://linkedin.com"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:scale-110 active:scale-95 shadow-sm shadow-[#0A66C2]/30"
              >
                <LinkedInIcon className="h-8 w-8" />
              </a>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-[0.7rem] font-bold uppercase tracking-[0.24em] text-[var(--nova-faint)]">
                {t(column.title)}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm font-medium text-[var(--nova-muted)] transition-colors hover:text-[var(--nova-cyan)]"
                    >
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5 sm:grid-cols-3">
          <a
            href={`mailto:${ADMIN_CONTACT.email}`}
            className="flex items-center gap-3 text-sm text-[var(--nova-muted)] transition-colors hover:text-[var(--nova-text)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]">
              <Mail className="h-4 w-4" />
            </span>
            {ADMIN_CONTACT.email}
          </a>
          <a
            href={`tel:${ADMIN_CONTACT.phone1}`}
            className="flex items-center gap-3 text-sm text-[var(--nova-muted)] transition-colors hover:text-[var(--nova-text)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]">
              <Phone className="h-4 w-4" />
            </span>
            {ADMIN_CONTACT.phone1}
          </a>
          <span className="flex items-center gap-3 text-sm text-[var(--nova-muted)]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nova-plasma)]/15 text-[var(--nova-plasma)]">
              <MapPin className="h-4 w-4" />
            </span>
            {t('footer.regionLine')}
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[var(--nova-faint)] sm:flex-row sm:items-center sm:justify-between">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} ERNEXIA. {t('footer.copyright')}
          </p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--nova-lime)]" />
            {t('footer.freeLine')}
          </p>
        </div>
      </div>
    </footer>
  );
}
