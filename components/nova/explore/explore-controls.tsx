'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Filter, LayoutGrid, List, MapPin, Search, Sparkles, X } from 'lucide-react';
import { Combobox } from '@/components/nova/combobox';
import type { CategorySummary } from '@/lib/data/public';

export function ExploreControls({
  regions,
  categories,
  total,
  matched,
}: {
  regions: string[];
  categories: CategorySummary[];
  total: number;
  matched: number;
}) {
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [region, setRegion] = useState(params.get('region') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? '');
  const [view, setView] = useState(params.get('view') === 'list' ? 'list' : 'grid');

  useEffect(() => {
    setQuery(params.get('q') ?? '');
    setRegion(params.get('region') ?? '');
    setCategory(params.get('category') ?? '');
    setView(params.get('view') === 'list' ? 'list' : 'grid');
  }, [params]);

  function push(next: { q?: string; region?: string; category?: string; view?: string; filter?: string }) {
    const search = new URLSearchParams();
    const finalQuery = next.q !== undefined ? next.q : query;
    const finalRegion = next.region !== undefined ? next.region : region;
    const finalCategory = next.category !== undefined ? next.category : category;
    const finalView = next.view !== undefined ? next.view : view;
    const finalFilter = next.filter !== undefined ? next.filter : params.get('filter') ?? '';

    if (finalQuery.trim()) search.set('q', finalQuery.trim());
    if (finalRegion) search.set('region', finalRegion);
    if (finalCategory) search.set('category', finalCategory);
    if (finalView === 'list') search.set('view', 'list');
    if (finalFilter === 'featured') search.set('filter', 'featured');

    router.push(`/explore${search.toString() ? `?${search.toString()}` : ''}`);
  }

  const active = [
    params.get('q') ? { key: 'q', label: `“${params.get('q')}”` } : null,
    region ? { key: 'region', label: region } : null,
    category ? { key: 'category', label: categories.find((c) => c.slug === category)?.label ?? category } : null,
    params.get('filter') === 'featured' ? { key: 'filter', label: 'Featured' } : null,
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div className="panel p-4 sm:p-5">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          push({ q: query });
        }}
        className="grid gap-2 lg:grid-cols-[1.6fr_0.7fr_0.8fr_auto_auto]"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-cyan)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Business, product, service or city…"
            aria-label="Search the directory"
            className="field pl-9"
          />
        </div>

        <div className="relative">
          <Combobox
            value={region}
            onChange={(val) => {
              setRegion(val);
              push({ region: val });
            }}
            options={[
              { value: '', label: 'All regions' },
              ...regions.map((item) => ({ value: item, label: item })),
            ]}
            placeholder="All regions"
            icon={<MapPin className="h-4 w-4 text-[var(--nova-solar)]" />}
            allowCustom
          />
        </div>

        <div className="relative">
          <Combobox
            value={category}
            onChange={(val) => {
              setCategory(val);
              push({ category: val });
            }}
            options={[
              { value: '', label: 'All activities' },
              ...categories.map((item) => ({
                value: item.slug,
                label: `${item.label} (${item.count})`,
                keywords: item.label,
              })),
            ]}
            placeholder="All activities"
            icon={<Sparkles className="h-4 w-4 text-[var(--nova-plasma)]" />}
            allowCustom
          />
        </div>

        <button type="submit" className="btn btn-signal text-xs">
          Search
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center justify-end gap-1 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-1">
          <button
            type="button"
            onClick={() => {
              setView('grid');
              push({ view: 'grid' });
            }}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              view === 'grid' ? 'bg-[var(--nova-blue)]/20 text-[var(--nova-cyan)]' : 'text-[var(--nova-muted)]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setView('list');
              push({ view: 'list' });
            }}
            aria-label="List view"
            aria-pressed={view === 'list'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              view === 'list' ? 'bg-[var(--nova-blue)]/20 text-[var(--nova-cyan)]' : 'text-[var(--nova-muted)]'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
          <Filter className="h-3 w-3" />
          {matched} of {total}
        </span>

        {active.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              if (item.key === 'q') {
                setQuery('');
                push({ q: '' });
              }
              if (item.key === 'region') {
                setRegion('');
                push({ region: '' });
              }
              if (item.key === 'category') {
                setCategory('');
                push({ category: '' });
              }
              if (item.key === 'filter') push({ filter: '' });
            }}
            className="chip chip-cyan transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]"
          >
            {item.label}
            <X className="h-2.5 w-2.5" />
          </button>
        ))}

        {active.length > 0 ? (
          <button
            type="button"
            onClick={() => router.push('/explore')}
            className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-rose)]"
          >
            Reset all
          </button>
        ) : null}
      </div>
    </div>
  );
}
