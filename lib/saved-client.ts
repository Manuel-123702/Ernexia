'use client';

import { useEffect, useState } from 'react';

/**
 * Saved businesses live in the browser only — no account required, nothing sent
 * to the server unless the visitor asks to share the list.
 */
export interface SavedBusiness {
  slug: string;
  name: string;
  city: string;
  region?: string;
  sector?: string;
  savedAt: string;
}

const KEY = 'ernexia:saved:v1';
const EVENT = 'ernexia:saved-changed';
const MAX_ITEMS = 60;

function safeParse(raw: string | null): SavedBusiness[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedBusiness =>
        Boolean(item) && typeof item.slug === 'string' && typeof item.name === 'string',
    );
  } catch {
    return [];
  }
}

export function readSaved(): SavedBusiness[] {
  if (typeof window === 'undefined') return [];
  return safeParse(window.localStorage.getItem(KEY));
}

function writeSaved(items: SavedBusiness[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function isSaved(slug: string): boolean {
  return readSaved().some((item) => item.slug === slug);
}

export function toggleSaved(item: Omit<SavedBusiness, 'savedAt'>): boolean {
  const current = readSaved();
  const exists = current.some((entry) => entry.slug === item.slug);
  if (exists) {
    writeSaved(current.filter((entry) => entry.slug !== item.slug));
    return false;
  }
  writeSaved([{ ...item, savedAt: new Date().toISOString() }, ...current]);
  return true;
}

export function removeSaved(slug: string) {
  writeSaved(readSaved().filter((entry) => entry.slug !== slug));
}

export function clearSaved() {
  writeSaved([]);
}

export function savedShareHref(): string {
  const slugs = readSaved().map((item) => item.slug);
  return slugs.length ? `/saved?items=${encodeURIComponent(slugs.join(','))}` : '/saved';
}

export function subscribeSaved(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

/** Reactive slug list for chrome such as the header badge. */
export function useSavedSlugs(): string[] {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(readSaved().map((item) => item.slug));
    sync();
    return subscribeSaved(sync);
  }, []);

  return slugs;
}
