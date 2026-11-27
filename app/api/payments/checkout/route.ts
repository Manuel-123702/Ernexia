import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db/prisma';
import { requireSeller, isResponse } from '@/lib/auth/guards';
import { PaymentAdapter } from '@/lib/payments/adapter';

/**
 * Creates a pending platform-fee order and a hosted payment link.
 * The payment only activates after a verified provider webhook — never here.
 */
export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const { planCode, interval, businessId, itemType, packageCode } = await req.json();

    let amount: number;
    let currency = 'XAF';
    let planId: string | null = null;
    let description = '';

    if (itemType === 'SUBSCRIPTION' || !itemType) {
      const plan = await prisma.plan.findUnique({ where: { code: String(planCode || '').toUpperCase() } });
      if (!plan || !plan.isActive) {
        return NextResponse.json({ message: 'Selected plan is not available.' }, { status: 400 });
      }
      planId = plan.id;
      amount = interval === 'yearly' ? Number(plan.priceYearly) : Number(plan.priceMonthly);
      description = `${plan.name} (${interval === 'yearly' ? 'Yearly' : 'Monthly'})`;
      if (amount <= 0) {
        return NextResponse.json({ message: 'This plan is free — no payment required.' }, { status: 400 });
      }
    } else if (itemType === 'ADVERTISING' && packageCode) {
      const pkg = await prisma.advertisingPackage.findUnique({ where: { code: String(packageCode) } });
      if (!pkg || !pkg.isActive) {
        return NextResponse.json({ message: 'Selected package is not available.' }, { status: 400 });
      }
      amount = Number(pkg.priceXaf);
      description = `${pkg.name} — ${pkg.durationDays} days`;
    } else {
      return NextResponse.json({ message: 'Unsupported purchase type.' }, { status: 400 });
    }

    const orderId = `ord_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    const provider = PaymentAdapter.activeProvider();

    const payment = await prisma.payment.create({
      data: {
        orderId,
        sellerId: seller.id,
        businessId: businessId || null,
        planId,
        amount,
        currency,
        provider: provider.code,
        status: 'AWAITING_PAYMENT',
        itemType: itemType === 'ADVERTISING' ? 'ADVERTISING' : 'SUBSCRIPTION',
        metadata: JSON.stringify({ planCode, interval, packageCode }),
      },
    });

    const session = await PaymentAdapter.createCheckoutSession({
      orderId,
      sellerId: seller.id,
      sellerEmail: seller.email,
      sellerPhone: seller.phone,
      businessId,
      amountXaf: amount,
      itemType: payment.itemType as 'SUBSCRIPTION' | 'ADDON' | 'ADVERTISING',
      planCode,
      description,
      returnUrl: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/${orderId}`,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: { checkoutUrl: session.checkoutUrl, providerRef: session.paymentId },
    });

    await prisma.auditLog.create({
      data: {
        actorId: seller.id,
        actorEmail: seller.email,
        action: 'PAYMENT_SESSION_CREATED',
        targetType: 'PAYMENT',
        targetId: orderId,
        metadata: `${description} — ${amount} ${currency}`,
      },
    });

    return NextResponse.json({
      ok: true,
      orderId,
      checkoutUrl: `/checkout/${orderId}`,
      amount,
      currency,
      status: 'AWAITING_PAYMENT',
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
