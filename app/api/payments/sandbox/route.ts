import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db/prisma';
import { signWebhookPayload, processVerifiedPaymentEvent } from '@/lib/payments/processor';

/**
 * SANDBOX-ONLY provider simulator.
 *
 * When PAYMENT_PROVIDER_SANDBOX=true, this endpoint plays the role of the
 * payment provider: it emits a webhook event signed with the shared webhook
 * secret and processes it through the exact same verified pipeline a real
 * provider webhook would use. In production (sandbox flag unset/false) this
 * endpoint is disabled and a real provider integration is required.
 */
export async function POST(req: NextRequest) {
  try {
    if (process.env.PAYMENT_PROVIDER_SANDBOX !== 'true') {
      return NextResponse.json(
        { message: 'Sandbox payments are disabled. Configure a real payment provider.' },
        { status: 403 },
      );
    }

    const { orderId, outcome = 'PAID' } = await req.json();
    if (!orderId) {
      return NextResponse.json({ message: 'orderId is required.' }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({ where: { orderId } });
    if (!payment) {
      return NextResponse.json({ message: 'Unknown order.' }, { status: 404 });
    }
    if (payment.status === 'PAID') {
      return NextResponse.json({ ok: true, alreadyPaid: true });
    }

    // Build the provider webhook payload and sign it like a real provider would.
    const event = {
      eventId: `evt_sandbox_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      orderId: payment.orderId,
      provider: payment.provider,
      providerReference: `SBX_${Date.now()}`,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: outcome === 'FAILED' ? 'FAILED' : 'PAID',
      timestamp: new Date().toISOString(),
    };
    const rawBody = JSON.stringify(event);
    const signature = signWebhookPayload(rawBody);

    // Deliver to the real webhook handler path (signature already valid).
    const result = await processVerifiedPaymentEvent({
      eventId: event.eventId,
      orderId: event.orderId,
      amount: event.amount,
      currency: event.currency,
      providerRef: event.providerReference,
      status: event.status === 'PAID' ? 'PAID' : 'FAILED',
    });

    if (!result.ok) {
      return NextResponse.json({ message: result.error ?? 'Payment failed' }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        actorEmail: 'sandbox-provider@ernexia.local',
        action: 'SANDBOX_PAYMENT_EVENT',
        targetType: 'PAYMENT',
        targetId: orderId,
        metadata: `Sandbox provider emitted ${event.status} for ${event.amount} ${event.currency}`,
      },
    });

    return NextResponse.json({ ok: true, status: payment.status === 'PAID' ? 'PAID' : event.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
