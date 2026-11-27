import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import {
  PaymentProviderError,
  campayCollect,
  flutterwaveCheckout,
  resolveProviderConfig,
} from '@/lib/payments/providers';

/**
 * Starts the real charge for an existing order. The order id is the capability
 * token, exactly as on the checkout page; no seller secrets are returned.
 *
 * Nothing here marks the order paid — the provider webhook does that after its
 * own signature / status verification.
 */
export async function POST(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }

    const body = await req.json().catch(() => ({}));
    const orderId = String(body.orderId ?? '').trim();
    const method = String(body.method ?? '').toUpperCase();
    const phone = String(body.phone ?? '').replace(/[^\d+]/g, '');

    if (!orderId) {
      return NextResponse.json({ message: 'orderId is required.' }, { status: 400 });
    }

    const provider = resolveProviderConfig();
    if (!provider.configured) {
      return NextResponse.json(
        {
          message: `${provider.label} is not configured on this deployment. Nothing was charged.`,
          missing: provider.missing,
        },
        { status: 503 },
      );
    }

    const payment = await prisma.payment.findUnique({ where: { orderId } });
    if (!payment) {
      return NextResponse.json({ message: 'Unknown order.' }, { status: 404 });
    }
    if (payment.status === 'PAID') {
      return NextResponse.json({ ok: true, alreadyPaid: true, mode: 'PAID' });
    }
    if (!['AWAITING_PAYMENT', 'PROCESSING', 'FAILED'].includes(payment.status)) {
      return NextResponse.json(
        { message: `This order is ${payment.status.toLowerCase()} and cannot be charged.` },
        { status: 409 },
      );
    }

    if (provider.code === 'SANDBOX') {
      return NextResponse.json({ ok: true, mode: 'SANDBOX' });
    }

    const [plan, seller] = await Promise.all([
      payment.planId ? prisma.plan.findUnique({ where: { id: payment.planId } }) : Promise.resolve(null),
      prisma.user.findUnique({
        where: { id: payment.sellerId },
        select: { email: true, fullName: true, phone: true },
      }),
    ]);

    let meta: { interval?: string; packageCode?: string } = {};
    try {
      meta = payment.metadata ? JSON.parse(payment.metadata) : {};
    } catch {
      meta = {};
    }

    const description = plan
      ? `ERNEXIA ${plan.name} plan`
      : meta.packageCode
        ? `ERNEXIA advertising ${meta.packageCode}`
        : 'ERNEXIA purchase';
    const amount = Number(payment.amount);

    if (provider.code === 'CAMPAY') {
      if (method === 'CARD') {
        return NextResponse.json(
          { message: 'Card payments are not supported by the configured provider. Choose mobile money.' },
          { status: 400 },
        );
      }
      if (phone.length < 9) {
        return NextResponse.json(
          { message: 'Enter the mobile money number that will receive the prompt.' },
          { status: 400 },
        );
      }

      const collect = await campayCollect({ orderId, amount, phone, description });

      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'PROCESSING',
          provider: provider.code,
          providerRef: collect.reference,
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: payment.sellerId,
          actorEmail: seller?.email ?? 'seller@ernexia.cm',
          action: 'PAYMENT_PROVIDER_CHARGE_STARTED',
          targetType: 'PAYMENT',
          targetId: orderId,
          metadata: `${provider.label} collect ${collect.reference} for ${amount} ${payment.currency}`,
        },
      });

      return NextResponse.json({
        ok: true,
        mode: 'USSD',
        reference: collect.reference,
        ussdCode: collect.ussdCode ?? null,
        message: collect.ussdCode
          ? `Dial ${collect.ussdCode} or approve the prompt on your phone.`
          : 'Approve the payment prompt on your phone.',
      });
    }

    // Flutterwave: hosted redirect.
    const checkout = await flutterwaveCheckout({
      orderId,
      amount,
      email: seller?.email ?? payment.sellerId,
      phone: seller?.phone ?? phone,
      name: seller?.fullName ?? 'ERNEXIA seller',
      description,
      redirectUrl: `${(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')}/checkout/${orderId}`,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PROCESSING',
        provider: provider.code,
        checkoutUrl: checkout.link,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: payment.sellerId,
        actorEmail: seller?.email ?? 'seller@ernexia.cm',
        action: 'PAYMENT_PROVIDER_CHARGE_STARTED',
        targetType: 'PAYMENT',
        targetId: orderId,
        metadata: `${provider.label} hosted checkout for ${amount} ${payment.currency}`,
      },
    });

    return NextResponse.json({ ok: true, mode: 'REDIRECT', url: checkout.link });
  } catch (err: any) {
    if (err instanceof PaymentProviderError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json({ message: 'The database is waking up. Please retry.' }, { status: 503 });
    }
    return NextResponse.json(
      { message: err.message ?? 'Could not start the payment.' },
      { status: 500 },
    );
  }
}
