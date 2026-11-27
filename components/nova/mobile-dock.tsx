'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Compass, LayoutGrid, Search, Sparkles, Wallet } from 'lucide-react';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import type { MessageKey } from '@/lib/i18n';

const ITEMS: {
  label: MessageKey;
  href: string;
  icon: typeof Compass;
}[] = [
  { label: 'dock.explore', href: '/explore', icon: Compass },
  { label: 'dock.sectors', href: '/categories', icon: LayoutGrid },
  { label: 'dock.search', href: '__search__', icon: Search },
  { label: 'dock.pricing', href: '/pricing', icon: Wallet },
  { label: 'dock.account', href: '/login', icon: Building2 },
];

export function MobileDock() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      aria-label={t('dock.explore')}
      className="fixed inset-x-3 bottom-3 z-40 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-between rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel)] px-1.5 py-1.5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.href !== '__search__' && pathname.startsWith(item.href);
          if (item.href === '__search__') {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('nova:command'))}
                aria-label={t('header.searchAria')}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[var(--nova-muted)]"
              >
                <Icon className="h-5 w-5" />
                <span className="text-[0.58rem] font-semibold">{t(item.label)}</span>
              </button>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 transition-colors ${
                active
                  ? 'bg-[var(--nova-blue)]/15 text-[var(--nova-cyan)]'
                  : 'text-[var(--nova-muted)] hover:text-[var(--nova-text)]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[0.58rem] font-semibold">{t(item.label)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
