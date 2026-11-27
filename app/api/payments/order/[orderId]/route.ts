import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { resolveProviderConfig, sandboxEnabled } from '@/lib/payments/providers';

function maskEmail(email: string | null | undefined): string | null {
  if (!email || !email.includes('@')) return email ?? null;
  const [local, domain] = email.split('@');
  const head = local.slice(0, 2);
  return `${head}${'•'.repeat(Math.max(1, local.length - 2))}@${domain}`;
}

/**
 * Public-safe order summary for the hosted checkout page.
 * The order id acts as the capability token; no seller secrets are returned.
 */
export async function GET(_req: NextRequest, { params }: { params: { orderId: string } }) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { orderId: params.orderId },
    });

    if (!payment) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }

    const [plan, business, seller] = await Promise.all([
      payment.planId
        ? prisma.plan.findUnique({ where: { id: payment.planId } })
        : Promise.resolve(null),
      payment.businessId
        ? prisma.business.findUnique({
            where: { id: payment.businessId },
            select: { name: true, slug: true, city: true },
          })
        : Promise.resolve(null),
      prisma.user.findUnique({
        where: { id: payment.sellerId },
        select: { email: true, fullName: true },
      }),
    ]);

    let meta: {
      planCode?: string;
      interval?: string;
      packageCode?: string;
    } = {};
    try {
      meta = payment.metadata ? JSON.parse(payment.metadata) : {};
    } catch {
      meta = {};
    }

    const interval = meta.interval === 'yearly' ? 'yearly' : 'monthly';
    const provider = resolveProviderConfig();
    const sandbox = sandboxEnabled();

    return NextResponse.json({
      ok: true,
      order: {
        orderId: payment.orderId,
        amount: Number(payment.amount),
        currency: payment.currency,
        status: payment.status,
        itemType: payment.itemType,
        provider: payment.provider,
        description: plan
          ? `${plan.name} (${interval === 'yearly' ? 'Yearly' : 'Monthly'})`
          : meta.packageCode
            ? `${meta.packageCode} advertising placement`
            : 'ERNEXIA platform purchase',
        interval,
        plan: plan
          ? {
              code: plan.code,
              name: plan.name,
              description: plan.description,
              maxBusinesses: plan.maxBusinesses,
              maxProductsPerBusiness: plan.maxProductsPerBusiness,
              maxServicesPerBusiness: plan.maxServicesPerBusiness,
              featuredEligible: plan.isFeaturedEligible,
              advancedAnalytics: plan.advancedAnalytics,
            }
          : null,
        business,
        seller: {
          name: seller?.fullName ?? 'ERNEXIA seller',
          email: maskEmail(seller?.email),
        },
        createdAt: payment.createdAt.toISOString(),
        verifiedAt: payment.verifiedAt ? payment.verifiedAt.toISOString() : null,
        sandboxEnabled: sandbox,
        providerConfigured: provider.configured,
        providerLabel: provider.label,
        providerCode: provider.code,
        providerMissing: provider.missing,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
