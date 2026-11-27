'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Command,
  CornerDownLeft,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

interface DiscoveryItem {
  type: 'business' | 'category' | 'region';
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

const TYPE_META = {
  business: { icon: Building2, label: 'Business', href: '/explore' },
  category: { icon: Sparkles, label: 'Sector', href: '/categories' },
  region: { icon: MapPin, label: 'Region', href: '/explore' },
} as const;

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    const onOpen = () => setOpen(true);
    window.addEventListener('nova:command', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('nova:command', onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    if (items.length === 0 && !loading) {
      setLoading(true);
      fetch('/api/discover/index')
        .then((res) => (res.ok ? res.json() : { items: [] }))
        .then((data) => setItems(Array.isArray(data.items) ? data.items : []))
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items.slice(0, 9);
    return items
      .filter((item) => item.keywords.includes(normalized) || item.title.toLowerCase().includes(normalized))
      .slice(0, 10);
  }, [items, query]);

  useEffect(() => setActive(0), [query]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => Math.min(results.length - 1, value + 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    }
    if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      go(results[active].href);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] sm:pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#03050d]/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--nova-line)] px-4 py-3.5">
              <Search className="h-4 w-4 text-[var(--nova-cyan)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search businesses, sectors, regions…"
                className="flex-1 bg-transparent text-sm text-[var(--nova-text)] outline-none placeholder:text-[var(--nova-faint)]"
              />
              {loading ? <Loader2 className="h-4 w-4 animate-spin text-[var(--nova-faint)]" /> : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[var(--nova-line)] p-1 text-[var(--nova-faint)] hover:text-[var(--nova-text)]"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-[var(--nova-text)]">No signal found</p>
                  <p className="mt-1 text-xs text-[var(--nova-muted)]">
                    Try a business name, a city like Douala, or a sector like Energy.
                  </p>
                </div>
              ) : (
                results.map((item, index) => {
                  const meta = TYPE_META[item.type];
                  const Icon = meta.icon;
                  return (
                    <Link
                      key={`${item.type}-${item.href}-${index}`}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActive(index)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        active === index
                          ? 'bg-[var(--nova-blue)]/15 ring-1 ring-[var(--nova-blue)]/30'
                          : 'hover:bg-[var(--nova-panel-2)]'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nova-line)] bg-[var(--nova-panel-2)] text-[var(--nova-cyan)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[var(--nova-text)]">
                          {item.title}
                        </span>
                        <span className="block truncate text-[0.7rem] text-[var(--nova-muted)]">
                          {item.subtitle}
                        </span>
                      </span>
                      <span className="hidden text-[0.62rem] font-bold uppercase tracking-widest text-[var(--nova-faint)] sm:inline">
                        {meta.label}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--nova-faint)]" />
                    </Link>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--nova-line)] px-4 py-2.5 text-[0.65rem] font-semibold text-[var(--nova-faint)]">
              <span className="inline-flex items-center gap-1.5">
                <Command className="h-3 w-3" /> Keyboard-first discovery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CornerDownLeft className="h-3 w-3" /> Open
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
