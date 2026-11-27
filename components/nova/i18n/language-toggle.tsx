'use client';

import { Languages } from 'lucide-react';
import { LOCALES, LOCALE_META } from '@/lib/i18n';
import { useI18n } from '@/components/nova/i18n/locale-provider';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={`inline-flex items-center gap-0.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] p-0.5 ${className}`}
    >
      <Languages className="ml-1 h-3 w-3 text-[var(--nova-faint)]" aria-hidden />
      {LOCALES.map((entry) => {
        const active = entry === locale;
        return (
          <button
            key={entry}
            type="button"
            onClick={() => setLocale(entry)}
            aria-pressed={active}
            title={LOCALE_META[entry].label}
            lang={LOCALE_META[entry].htmlLang}
            className={`rounded-lg px-1.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.06em] transition-colors ${
              active
                ? 'bg-[var(--nova-cyan)]/15 text-[var(--nova-cyan)]'
                : 'text-[var(--nova-faint)] hover:text-[var(--nova-text)]'
            }`}
          >
            {LOCALE_META[entry].short}
          </button>
        );
      })}
    </div>
  );
}
