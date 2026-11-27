import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { requireSeller, getSellerPlan, isResponse } from '@/lib/auth/guards';
import { VERIFICATION_ACTIONS, verificationStates } from '@/lib/verification';

export async function GET(req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json(
        { message: 'The database is waking up. Please retry.' },
        { status: 503 },
      );
    }
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    const activeBizId = req.cookies.get('ernexia_active_biz')?.value;

    const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);

    const [businesses, products, services, { plan, subscription }, events, payments] =
      await Promise.all([
        prisma.business.findMany({ where: { ownerId: seller.id }, orderBy: { createdAt: 'asc' } }),
        prisma.product.findMany({
          where: { business: { ownerId: seller.id } },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.service.findMany({
          where: { business: { ownerId: seller.id } },
          orderBy: { createdAt: 'desc' },
        }),
        getSellerPlan(seller.id),
        prisma.analyticsEvent.findMany({
          where: { business: { ownerId: seller.id }, createdAt: { gte: since } },
          orderBy: { createdAt: 'desc' },
          take: 6000,
          select: { businessId: true, eventType: true, createdAt: true },
        }),
        prisma.payment.findMany({
          where: { sellerId: seller.id },
          orderBy: { createdAt: 'desc' },
          take: 12,
        }),
      ]);

    const resolvedActiveBiz =
      activeBizId && businesses.some((b) => b.id === activeBizId)
        ? activeBizId
        : businesses[0]?.id ?? '';

    const verificationLogs = businesses.length
      ? await prisma.auditLog.findMany({
          where: {
            targetType: 'BUSINESS',
            targetId: { in: businesses.map((business) => business.id) },
            action: { in: [...VERIFICATION_ACTIONS] },
          },
          orderBy: { createdAt: 'desc' },
          take: 200,
        })
      : [];
    const verificationMap = verificationStates(
      verificationLogs,
      businesses.map((business) => business.id),
    );

    const serialize = <T extends { price?: unknown; startingPrice?: unknown }>(rows: T[]) =>
      rows.map((r) => ({
        ...r,
        price: r.price == null ? null : Number(r.price),
        startingPrice: r.startingPrice == null ? null : Number(r.startingPrice),
      }));

    // ── 14-day signal series (real events only) ────────────────────────────────
    const days = 14;
    const buckets: { date: string; views: number; whatsapp: number; phone: number; website: number }[] =
      [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      buckets.push({
        date: d.toISOString().slice(0, 10),
        views: 0,
        whatsapp: 0,
        phone: 0,
        website: 0,
      });
    }
    const index = new Map(buckets.map((bucket) => [bucket.date, bucket]));
    const totals = { views: 0, whatsapp: 0, phone: 0, website: 0 };
    const byBusiness = new Map<string, { views: number; whatsapp: number; phone: number; website: number }>();

    for (const event of events) {
      const key = event.createdAt.toISOString().slice(0, 10);
      const bucket = index.get(key);
      const businessTotals =
        byBusiness.get(event.businessId) ?? { views: 0, whatsapp: 0, phone: 0, website: 0 };
      if (event.eventType === 'VIEW') {
        totals.views++;
        businessTotals.views++;
        if (bucket) bucket.views++;
      } else if (event.eventType === 'WHATSAPP_CLICK') {
        totals.whatsapp++;
        businessTotals.whatsapp++;
        if (bucket) bucket.whatsapp++;
      } else if (event.eventType === 'PHONE_CLICK') {
        totals.phone++;
        businessTotals.phone++;
        if (bucket) bucket.phone++;
      } else if (event.eventType === 'WEBSITE_CLICK') {
        totals.website++;
        businessTotals.website++;
        if (bucket) bucket.website++;
      }
      byBusiness.set(event.businessId, businessTotals);
    }

    return NextResponse.json({
      ok: true,
      sellerId: seller.id,
      seller: {
        id: seller.id,
        email: seller.email,
        fullName: seller.fullName,
        phone: seller.phone,
        role: seller.role,
        createdAt: seller.createdAt,
      },
      activeBizId: resolvedActiveBiz,
      businesses: businesses.map((business) => ({
        ...business,
        verification: verificationMap[business.id],
      })),
      products: serialize(products),
      services: serialize(services),
      planCode: plan?.code ?? 'FREE',
      planName: plan?.name ?? 'Free',
      maxBusinesses: plan?.maxBusinesses ?? 3,
      maxProducts: plan?.maxProductsPerBusiness ?? 5,
      maxServices: plan?.maxServicesPerBusiness ?? 5,
      featuredEligible: plan?.isFeaturedEligible ?? false,
      advancedAnalytics: plan?.advancedAnalytics ?? false,
      subscription: subscription
        ? {
            status: subscription.status,
            interval: subscription.interval,
            expiresAt: subscription.expiresAt,
            startsAt: subscription.startsAt,
          }
        : null,
      analytics: {
        totals,
        series: buckets,
        windowDays: days,
        byBusiness: Object.fromEntries(byBusiness),
      },
      payments: payments.map((payment) => ({
        id: payment.id,
        orderId: payment.orderId,
        amount: Number(payment.amount),
        currency: payment.currency,
        status: payment.status,
        itemType: payment.itemType,
        provider: payment.provider,
        createdAt: payment.createdAt,
      })),
    });
  } catch (err: any) {
    if (isDatabaseUnavailable(err)) {
      return NextResponse.json(
        { message: 'The database is waking up. Please retry.' },
        { status: 503 },
      );
    }
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
