import { NextResponse } from 'next/server';
import { getDiscoveryIndex } from '@/lib/data/public';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await getDiscoveryIndex();
    return NextResponse.json(
      { ok: true, items },
      { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=120' } },
    );
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, message: error?.message ?? 'Discovery index unavailable.', items: [] },
      { status: 200 },
    );
  }
}
