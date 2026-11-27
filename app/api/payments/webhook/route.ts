import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { processVerifiedPaymentEvent } from '@/lib/payments/processor';
import { PaymentAdapter } from '@/lib/payments/adapter';
import {
  parseCampayWebhook,
  parseFlutterwaveWebhook,
  type NormalizedPaymentEvent,
  type ProviderCode,
} from '@/lib/payments/providers';

async function reject(
  provider: ProviderCode,
  reason: string,
  status: number,
  orderId?: string,
) {
  await prisma.auditLog
    .create({
      data: {
        actorEmail: 'webhook@payment-provider',
        action: 'WEBHOOK_SIGNATURE_REJECTED',
        targetType: 'PAYMENT_WEBHOOK',
        targetId: orderId ?? null,
        metadata: `${provider}: ${reason}`.slice(0, 400),
      },
    })
    .catch(() => {});
  return NextResponse.json({ message: reason }, { status });
}

/**
 * Single webhook entry point for every provider.
 *
 * - Flutterwave posts `verif-hash` and we compare it to the configured hash.
 * - Campay posts to `/api/payments/webhook?provider=campay`; its shared secret
 *   (optional) plus an authoritative status lookup are both required.
 * - The ERNEXIA sandbox provider signs with the internal HMAC secret.
 *
 * Nothing is activated before those checks pass.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();

    const isFlutterwave = req.headers.has('verif-hash');
    const isCampay =
      req.headers.has('x-campay-signature') ||
      req.nextUrl.searchParams.get('provider') === 'campay';

    if (isFlutterwave || isCampay) {
      const parsed = isFlutterwave
        ? await parseFlutterwaveWebhook(rawBody, req.headers)
        : await parseCampayWebhook(rawBody, req.headers, req.nextUrl);

      if (!parsed.ok) {
        return reject(parsed.provider, parsed.reason, parsed.status);
      }
      return handleEvent(parsed.event, parsed.provider);
    }

    // ── Internal / sandbox HMAC contract ────────────────────────────────
    const signature =
      req.headers.get('x-ernexia-signature') ??
      req.headers.get('x-campay-signature') ??
      '';

    if (!PaymentAdapter.verifyWebhookSignature(rawBody, signature)) {
      return reject('SANDBOX', 'Invalid webhook signature', 401);
    }

    let body: any;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 });
    }

    const { eventId, orderId, amount, currency, status, providerReference } = body ?? {};
    if (!eventId || !orderId || amount === undefined) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    return handleEvent({
      eventId: String(eventId),
      orderId: String(orderId),
      amount: Number(amount),
      currency: String(currency || 'XAF'),
      providerRef: String(providerReference || 'provider_ref'),
      status: status === 'PAID' ? 'PAID' : 'FAILED',
    }, 'SANDBOX');
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

async function handleEvent(event: NormalizedPaymentEvent, provider: ProviderCode) {
  const result = await processVerifiedPaymentEvent({ ...event, provider });
  if (!result.ok) {
    return NextResponse.json({ message: result.error ?? 'Processing failed' }, { status: 400 });
  }
  return NextResponse.json(result);
}
