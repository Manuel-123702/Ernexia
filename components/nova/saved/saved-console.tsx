'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  Compass,
  Loader2,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BusinessCard } from '@/components/nova/business-card';
import { clearSaved, readSaved, subscribeSaved } from '@/lib/saved-client';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import type { DirectoryBusiness } from '@/lib/db/directory';

interface SavedConsoleProps {
  /** Slugs from a shared `?items=` link, or null for the visitor's own list. */
  sharedSlugs: string[] | null;
}

export function SavedConsole({ sharedSlugs }: SavedConsoleProps) {
  const { t } = useI18n();
  const shared = sharedSlugs !== null;
  const [slugs, setSlugs] = useState<string[]>(sharedSlugs ?? []);
  const [businesses, setBusinesses] = useState<DirectoryBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Own list: mirror localStorage so removals elsewhere update the page.
  useEffect(() => {
    if (shared) {
      setHydrated(true);
      return;
    }
    const sync = () => setSlugs(readSaved().map((item) => item.slug));
    sync();
    setHydrated(true);
    return subscribeSaved(sync);
  }, [shared]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    if (slugs.length === 0) {
      setBusinesses([]);
      setLoading(false);
      setFailed(false);
      return;
    }

    setLoading(true);
    setFailed(false);

    fetch(`/api/businesses?slugs=${encodeURIComponent(slugs.join(','))}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('lookup failed'))))
      .then((payload: { businesses?: DirectoryBusiness[] }) => {
        if (cancelled) return;
        const order = new Map(slugs.map((slug, index) => [slug, index]));
        const rows = (payload.businesses ?? []).slice().sort(
          (a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0),
        );
        setBusinesses(rows);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, slugs]);

  const shareHref = useMemo(() => {
    const list = slugs.length ? slugs : businesses.map((business) => business.slug);
    return list.length ? `/saved?items=${encodeURIComponent(list.join(','))}` : '';
  }, [businesses, slugs]);

  const copyShareLink = useCallback(async () => {
    if (!shareHref) return;
    const absolute =
      typeof window === 'undefined' ? shareHref : `${window.location.origin}${shareHref}`;
    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      toast.success(t('saved.toastCopied'));
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error(t('saved.toastCopyFailed'), { description: absolute });
    }
  }, [shareHref, t]);

  const count = slugs.length;
  const missing = !loading && !failed && count > 0 ? count - businesses.length : 0;

  return (
    <div className="pb-12">
      <section className="relative overflow-hidden py-8 sm:py-12">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora aurora-solar right-[12%] top-0 h-72 w-72 opacity-30" />
          <div className="aurora aurora-cyan left-[6%] top-10 h-64 w-64 opacity-25" />
          <div className="data-grid absolute inset-0 opacity-40" />
        </div>

        <div className="nova-container">
          <span className="eyebrow">
            {shared ? <Users className="h-3.5 w-3.5 text-[var(--nova-cyan)]" /> : <Bookmark className="h-3.5 w-3.5 text-[var(--nova-solar)]" />}
            {shared ? t('saved.eyebrowShared') : t('saved.eyebrowOwn')}
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)] sm:text-5xl">
            {shared ? t('saved.titleShared') : t('saved.titleOwn')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--nova-muted)]">
            {shared ? t('saved.blurbShared') : t('saved.blurbOwn')}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="chip chip-cyan">
              <Bookmark className="h-3 w-3" />
              {loading
                ? t('saved.loading')
                : t(count === 1 ? 'saved.countOne' : 'saved.countMany', { count })}
            </span>
            {shareHref ? (
              <button type="button" onClick={copyShareLink} className="btn btn-ghost text-xs">
                <Share2 className="h-3.5 w-3.5" />
                {copied ? t('saved.copied') : t('saved.copyLink')}
              </button>
            ) : null}
            {!shared && count > 0 ? (
              <button
                type="button"
                onClick={() => {
                  clearSaved();
                  toast.success(t('saved.toastCleared'));
                }}
                className="btn btn-ghost text-xs text-[var(--nova-faint)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t('saved.clearAll')}
              </button>
            ) : null}
            <Link href="/explore" className="btn btn-solar text-xs">
              <Compass className="h-3.5 w-3.5" />
              {t('saved.keepExploring')}
            </Link>
          </div>
        </div>
      </section>

      <div className="nova-container">
        {loading ? (
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-6 text-sm text-[var(--nova-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t('saved.loading')}
          </div>
        ) : failed ? (
          <div className="rounded-2xl border border-[var(--nova-solar)]/30 bg-[var(--nova-solar)]/8 p-6">
            <p className="font-display text-base font-semibold text-[var(--nova-text)]">
              {t('saved.failedTitle')}
            </p>
            <p className="mt-1 text-sm text-[var(--nova-muted)]">
              {t('saved.failedBody')}
            </p>
            <Link href="/explore" className="btn btn-solar mt-4 text-xs">
              {t('saved.openDirectory')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : businesses.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel)] p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] text-[var(--nova-solar)]">
              <Bookmark className="h-5 w-5" />
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-[var(--nova-text)]">
              {shared ? t('saved.emptyShared') : t('saved.emptyOwn')}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--nova-muted)]">
              {t('saved.emptyBody')}
            </p>
            <Link href="/explore" className="btn btn-solar mt-5 text-xs">
              {t('saved.browse')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <>
            {missing > 0 ? (
              <p className="mb-4 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/60 px-3 py-2 text-[0.72rem] text-[var(--nova-faint)]">
                {t(missing === 1 ? 'saved.missingOne' : 'saved.missingMany', { count: missing })}
              </p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {businesses.map((business) => (
                <BusinessCard key={business.slug} business={business} editorial={business.sourceUrl ? true : undefined} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
