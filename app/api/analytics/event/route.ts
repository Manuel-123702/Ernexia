import { NextRequest, NextResponse } from 'next/server';
import { recordBusinessEvent, TRACKABLE_EVENTS, type TrackableEvent } from '@/lib/analytics';

/**
 * Public click analytics. Fire-and-forget from the browser: it answers 202 even
 * when the database is unavailable, because tracking must never break contact.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : '';
    const eventType = String(body?.eventType ?? '') as TrackableEvent;

    if (!slug || !TRACKABLE_EVENTS.includes(eventType)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (eventType === 'VIEW') {
      // Page views are recorded server-side to avoid easy inflation.
      return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
    }

    const listingType =
      body?.listingType === 'PRODUCT' || body?.listingType === 'SERVICE'
        ? body.listingType
        : 'BUSINESS';

    void recordBusinessEvent(slug, eventType, {
      listingType,
      listingId: typeof body?.listingId === 'string' ? body.listingId : undefined,
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: true }, { status: 202 });
  }
}
