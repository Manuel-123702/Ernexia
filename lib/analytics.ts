import crypto from 'crypto';
import { prisma } from '@/lib/db/prisma';

export const TRACKABLE_EVENTS = [
  'VIEW',
  'WHATSAPP_CLICK',
  'PHONE_CLICK',
  'WEBSITE_CLICK',
  'SEARCH_IMPRESSION',
] as const;

export type TrackableEvent = (typeof TRACKABLE_EVENTS)[number];

/**
 * Analytics must never slow a public page down, and a suspended database must
 * never be hammered by every visitor. A failed write opens a short circuit so
 * page views skip the database until it is likely back.
 */
let blockedUntil = 0;
let lastFailureAt = 0;

/** In-memory de-duplication so an RSC double-render does not double-count. */
const seen = new Map<string, number>();
const SEEN_TTL_MS = 1000 * 60 * 60 * 12;
const SEEN_MAX = 5000;

function pruneSeen(now: number) {
  if (seen.size <= SEEN_MAX) return;
  for (const [key, at] of seen) {
    if (now - at > SEEN_TTL_MS) seen.delete(key);
  }
}

export function hashIp(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const salt = process.env.ERNEXIA_ANALYTICS_SALT ?? 'ernexia-analytics';
  return crypto.createHash('sha256').update(`${salt}:${raw}`).digest('hex').slice(0, 32);
}

export function clientIpFrom(headers: Headers): string | undefined {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    undefined
  );
}

interface RecordOptions {
  listingType?: 'BUSINESS' | 'PRODUCT' | 'SERVICE';
  listingId?: string;
  userAgent?: string | null;
  ipHash?: string;
  city?: string;
  /** Skip writing if an identical view was already recorded recently. */
  dedupeKey?: string;
}

/**
 * Writes one analytics event for a live (database-owned) business. Editorial
 * snapshot slugs resolve to their seeded row; unknown slugs are ignored.
 * Never throws.
 */
export async function recordBusinessEvent(
  slug: string,
  eventType: TrackableEvent,
  options: RecordOptions = {},
): Promise<boolean> {
  const now = Date.now();
  if (now < blockedUntil) return false;

  if (options.dedupeKey) {
    const previous = seen.get(options.dedupeKey);
    if (previous && now - previous < SEEN_TTL_MS) return false;
    seen.set(options.dedupeKey, now);
    pruneSeen(now);
  }

  try {
    const business = await prisma.business.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!business) return false;

    await prisma.analyticsEvent.create({
      data: {
        businessId: business.id,
        eventType,
        listingType: options.listingType ?? 'BUSINESS',
        listingId: options.listingId ?? null,
        userAgent: options.userAgent?.slice(0, 250) ?? null,
        ipHash: options.ipHash ?? null,
        city: options.city ?? null,
      },
    });
    return true;
  } catch {
    // A failed write should not retry on every request; pause for 90s.
    if (now - lastFailureAt > 60_000) {
      lastFailureAt = now;
      blockedUntil = now + 90_000;
    }
    return false;
  }
}
