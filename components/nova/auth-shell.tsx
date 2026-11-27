import Link from 'next/link';
import { ArrowLeft, BadgeCheck, Globe2, MessageCircle, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/nova/theme-toggle';
import { LanguageToggle } from '@/components/nova/i18n/language-toggle';
import { HERO_IMAGES } from '@/lib/constants/imagery';
import { getServerLocale } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export function AuthShell({ children }: { children: React.ReactNode }) {
  const locale = getServerLocale();

  return (
    <div className="nova-page relative min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
          <div
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage: `linear-gradient(160deg, rgba(4,6,15,0.78), rgba(6,14,38,0.86) 55%, rgba(4,6,15,0.96)), url(${HERO_IMAGES.market})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_12%,rgba(63,224,255,0.28),transparent_55%)]" />

          <div className="flex items-center justify-between">
            <Link
              href="/"
              aria-label="ERNEXIA home"
              className="inline-block transition-transform hover:scale-105"
            >
              <img src="/logo.png" alt="ERNEXIA" className="h-11 w-auto object-contain xl:h-12" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/25 px-3 py-2 text-[0.7rem] font-semibold text-white/85 backdrop-blur transition-colors hover:bg-black/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t(locale, 'auth.backToSite')}
            </Link>
          </div>

          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-white/75 backdrop-blur">
              <Globe2 className="h-3 w-3 text-[#3FE0FF]" />
              {t(locale, 'auth.discovery')}
            </span>
            <p className="mt-5 font-display text-4xl font-semibold leading-[1.02] text-white xl:text-5xl">
              {t(locale, 'auth.title1')}
              <br />
              <span className="text-aurora">{t(locale, 'auth.title2')}</span>
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">
              {t(locale, 'auth.blurb')}
            </p>

            <div className="mt-8 grid gap-2">
              {[
                { icon: BadgeCheck, text: t(locale, 'auth.perkFree') },
                { icon: MessageCircle, text: t(locale, 'auth.perkWhatsapp') },
                { icon: ShieldCheck, text: t(locale, 'auth.perkSecurity') },
              ].map((item) => (
                <div
                  key={item.text}
                  className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 backdrop-blur"
                >
                  <item.icon className="h-4 w-4 shrink-0 text-[#3FE0FF]" />
                  <span className="text-[0.76rem] font-medium text-white/80">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[0.68rem] text-white/40">
            © {new Date().getFullYear()} ERNEXIA · Discover. Connect. Grow.
          </p>
        </aside>

        {/* Form panel */}
        <main className="relative flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between lg:justify-end">
            <Link
              href="/"
              aria-label="ERNEXIA home"
              className="inline-block transition-transform hover:scale-105 lg:hidden"
            >
              <img src="/logo.png" alt="ERNEXIA" className="h-9 w-auto object-contain" />
            </Link>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-3 py-2 text-[0.7rem] font-semibold text-[var(--nova-muted)] transition-colors hover:text-[var(--nova-cyan)] lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t(locale, 'auth.site')}
              </Link>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center py-8">
            <div className="w-full max-w-xl">{children}</div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[0.64rem] font-semibold text-[var(--nova-faint)]">
            <Link href="/terms" className="transition-colors hover:text-[var(--nova-text)]">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[var(--nova-text)]">
              Privacy
            </Link>
            <Link href="/faq" className="transition-colors hover:text-[var(--nova-text)]">
              FAQ
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[var(--nova-text)]">
              Contact
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
