'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Search, Sparkles, TrendingUp } from 'lucide-react';
import { useI18n } from '@/components/nova/i18n/locale-provider';

export function HeroSearch({
  regions,
  suggestions,
}: {
  regions: string[];
  suggestions: { label: string; value: string; type: string }[];
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const [focused, setFocused] = useState(false);

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return suggestions
      .filter((item) => item.label.toLowerCase().includes(normalized))
      .slice(0, 6);
  }, [query, suggestions]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (region) params.set('region', region);
    router.push(`/explore${params.toString() ? `?${params.toString()}` : ''}`);
  }

  return (
    <form
      onSubmit={submit}
      className="relative z-20 mt-8 w-full max-w-2xl"
      role="search"
      aria-label={t('search.aria')}
    >
      <div className="holo-frame shadow-[0_30px_80px_-40px_rgba(63,224,255,0.65)]">
        <div className="flex flex-col gap-2 bg-[var(--nova-panel-solid)]/95 p-2 backdrop-blur-2xl sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2.5 px-2.5 py-1">
            <Search className="h-4 w-4 shrink-0 text-[var(--nova-cyan)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.aria')}
              className="w-full bg-transparent py-2 text-sm font-medium text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-faint)]"
            />
          </div>

          <div className="hidden h-7 w-px bg-[var(--nova-line)] sm:block" />

          <div className="flex items-center gap-1.5 px-2 sm:w-auto">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--nova-solar)]" />
            <input
              list="hero-regions-list"
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              placeholder={t('search.allRegions')}
              aria-label={t('search.filterRegion')}
              className="w-full bg-transparent py-2 text-xs font-semibold text-[var(--nova-text-soft)] outline-none placeholder:text-[var(--nova-faint)] sm:w-32"
            />
            <datalist id="hero-regions-list">
              <option value="">{t('search.allRegions')}</option>
              {regions.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <button type="submit" className="btn btn-solar shrink-0 px-4 py-2.5 text-xs sm:text-sm">
            {t('search.submit')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Suggestion dropdown */}
      {focused && matches.length > 0 ? (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)] p-1.5 shadow-2xl">
          {matches.map((match) => (
            <button
              key={`${match.type}-${match.value}`}
              type="button"
              onMouseDown={(event) => {
                event.preventDefault();
                setQuery(match.value);
                router.push(
                  match.type === 'business'
                    ? `/business/${match.value}`
                    : `/explore?q=${encodeURIComponent(match.value)}${region ? `&region=${encodeURIComponent(region)}` : ''}`,
                );
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--nova-text)] transition-colors hover:bg-[var(--nova-panel-2)]"
            >
              <span className="truncate">{match.label}</span>
              <span className="shrink-0 text-[0.6rem] font-bold uppercase tracking-widest text-[var(--nova-faint)]">
                {match.type}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 pl-1">
        <TrendingUp className="h-3.5 w-3.5 text-[var(--nova-faint)]" />
        {[
          { label: 'Douala', href: '/explore?q=Douala' },
          { label: 'IT services', href: '/explore?category=it-computer-services' },
          { label: 'Featured', href: '/explore?filter=featured' },
          { label: 'Farm supplies', href: '/explore?category=farm-supplies' },
        ].map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => router.push(chip.href)}
            className="chip transition-colors hover:border-[var(--nova-cyan)] hover:text-[var(--nova-cyan)]"
          >
            {chip.label}
          </button>
        ))}
        <span className="ml-auto hidden items-center gap-1 text-[0.65rem] font-semibold text-[var(--nova-faint)] sm:flex">
          <Sparkles className="h-3 w-3 text-[var(--nova-solar)]" />
          {t('search.allTenRegions')}
        </span>
      </div>
    </form>
  );
}
