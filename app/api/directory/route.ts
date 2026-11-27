import { NextResponse } from 'next/server';
import { getPublicDirectory } from '@/lib/data/public';

export const dynamic = 'force-dynamic';

/**
 * Public directory feed. The published snapshot renders instantly and live
 * seller listings from Prisma/Neon merge in as soon as they are available.
 */
export async function GET() {
  try {
    const directory = await getPublicDirectory();
    return NextResponse.json({
      ok: true,
      source: directory.source,
      degraded: directory.degraded,
      fetchedAt: directory.fetchedAt,
      count: directory.businesses.length,
      businesses: directory.businesses,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Directory unavailable';
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
