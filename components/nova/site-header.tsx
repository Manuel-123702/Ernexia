'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  Bookmark,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { NAV_LINKS, LOGIN_HREF, REGISTER_HREF } from '@/lib/navigation';
import { ThemeToggle } from '@/components/nova/theme-toggle';
import { useSavedSlugs } from '@/lib/saved-client';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import { LanguageToggle } from '@/components/nova/i18n/language-toggle';
import type { MessageKey } from '@/lib/i18n';

const NAV_KEYS: Record<string, MessageKey> = {
  '/explore': 'nav.explore',
  '/categories': 'nav.categories',
  '/pricing': 'nav.pricing',
  '/about': 'nav.about',
  '/contact': 'nav.contact',
};

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const savedCount = useSavedSlugs();
  const { t } = useI18n();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function openCommand() {
    window.dispatchEvent(new CustomEvent('nova:command'));
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`mx-auto max-w-7xl rounded-2xl border transition-all duration-500 ${
          scrolled
            ? 'border-[var(--nova-line-strong)] bg-[var(--nova-panel)] shadow-[0_20px_50px_-20px_rgba(20,85,184,0.35)] backdrop-blur-2xl'
            : 'border-[var(--nova-line)] bg-gradient-to-r from-[var(--nova-panel)] via-[var(--nova-panel-2)] to-[var(--nova-panel)] shadow-[0_10px_35px_-15px_rgba(63,224,255,0.2)] backdrop-blur-xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
          {/* Brand Logo - 100% transparent, perfectly proportioned to header banner */}
          <Link
            href="/"
            aria-label="ERNEXIA home"
            className="flex shrink-0 items-center transition-transform hover:scale-105"
          >
            <img
              src="/logo.png"
              alt="ERNEXIA"
              className="h-9 w-auto object-contain sm:h-10"
            />
          </Link>

          {/* Desktop nav — exactly ONE word per link */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-xl px-4 py-2 text-[0.84rem] font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-[var(--nova-line)]/50 text-[var(--nova-cyan)]'
                      : 'text-[var(--nova-text)] hover:bg-[var(--nova-line)]/30 hover:text-[var(--nova-cyan)]'
                  }`}
                >
                  {NAV_KEYS[link.href] ? t(NAV_KEYS[link.href]) : link.label}
                  {active ? (
                    <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[var(--nova-cyan)] to-transparent shadow-[0_0_8px_var(--nova-cyan)]" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCommand}
              aria-label={t('header.searchAria')}
              className="hidden items-center gap-2 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-3 py-2 text-xs font-semibold text-[var(--nova-text)] transition-all hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)] md:flex"
            >
              <Search className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
              <span className="hidden xl:inline">{t('header.search')}</span>
              <kbd className="hidden rounded border border-[var(--nova-line)] bg-[var(--nova-ink)] px-1.5 py-0.5 font-mono text-[0.6rem] text-[var(--nova-muted)] xl:inline">
                ⌘K
              </kbd>
            </button>

            <LanguageToggle className="hidden sm:inline-flex" />
            <ThemeToggle className="hidden sm:inline-flex" />

            <Link
              href="/saved"
              aria-label={
                savedCount.length > 0
                  ? `${t('header.savedAria')} (${savedCount.length})`
                  : t('header.savedAria')
              }
              title={t('header.savedAria')}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-2.5 text-xs font-semibold text-[var(--nova-text)] transition-all hover:border-[var(--nova-solar)] hover:text-[var(--nova-solar)]"
            >
              <Bookmark className={`h-3.5 w-3.5 ${savedCount.length ? 'fill-current text-[var(--nova-solar)]' : ''}`} />
              <span className="hidden xl:inline">{t('header.saved')}</span>
              {savedCount.length > 0 ? (
                <span className="rounded-full bg-[var(--nova-solar)] px-1.5 text-[0.6rem] font-bold text-[#1a1206]">
                  {savedCount.length}
                </span>
              ) : null}
            </Link>

            <Link
              href={LOGIN_HREF}
              className="hidden rounded-xl px-3 py-2 text-[0.84rem] font-semibold text-[var(--nova-text)] transition-colors hover:text-[var(--nova-cyan)] sm:inline-flex"
            >
              {t('header.login')}
            </Link>

            <Link
              href={REGISTER_HREF}
              className="btn btn-solar hidden px-3.5 py-2 text-[0.8rem] shadow-[0_0_20px_rgba(255,154,31,0.35)] transition-all hover:shadow-[0_0_25px_rgba(255,154,31,0.5)] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t('header.register')}
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t('header.menuClose') : t('header.menuOpen')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] text-[var(--nova-text)] lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open ? (
          <div id="mobile-nav" className="border-t border-[var(--nova-line)] px-4 pb-4 pt-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-3 py-2.5 text-sm font-semibold text-[var(--nova-text)] hover:text-[var(--nova-cyan)]"
                >
                  {NAV_KEYS[link.href] ? t(NAV_KEYS[link.href]) : link.label}
                </Link>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href={LOGIN_HREF}
                onClick={() => setOpen(false)}
                className="btn btn-ghost py-2.5 text-xs text-[var(--nova-text)]"
              >
                {t('header.login')}
              </Link>
              <Link
                href={REGISTER_HREF}
                onClick={() => setOpen(false)}
                className="btn btn-solar py-2.5 text-xs"
              >
                {t('header.register')}
              </Link>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--nova-line)] pt-3">
              <button
                type="button"
                onClick={openCommand}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--nova-line)] px-3 py-2 text-xs font-semibold text-[var(--nova-text)]"
              >
                <Search className="h-3.5 w-3.5 text-[var(--nova-cyan)]" /> {t('header.command')}
              </button>
              <div className="flex items-center gap-2">
                <LanguageToggle />
                <ThemeToggle />
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-widest text-[var(--nova-muted)] hover:text-[var(--nova-cyan)]"
                >
                  {t('header.admin')} <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
