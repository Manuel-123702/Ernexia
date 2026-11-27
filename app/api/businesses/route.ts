import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPublicDirectory } from '@/lib/data/public';

export const dynamic = 'force-dynamic';

const MAX_SLUGS = 60;

/**
 * Batch lookup used by the browser-local shortlist. The visitor's saved slugs
 * live in localStorage, so the page needs a way to hydrate them into full
 * cards without leaking the whole directory into the client payload.
 */
export async function GET(req: NextRequest) {
  try {
    const raw = req.nextUrl.searchParams.get('slugs') ?? '';
    const slugs = raw
      .split(',')
      .map((slug) => slug.trim())
      .filter(Boolean)
      .slice(0, MAX_SLUGS);

    if (slugs.length === 0) {
      return NextResponse.json({ ok: true, businesses: [] });
    }

    const wanted = new Set(slugs);
    const { businesses } = await getPublicDirectory();
    const matches = businesses.filter((business) => wanted.has(business.slug));

    return NextResponse.json({ ok: true, count: matches.length, businesses: matches });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lookup failed';
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
