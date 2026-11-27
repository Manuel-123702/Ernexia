import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureDatabaseAwake, isDatabaseUnavailable } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';
import { VERIFICATION_ACTIONS, parseVerificationMeta, verificationStates } from '@/lib/verification';

/**
 * Administrator mission-control payload.
 * Everything here is read from the live database; no metrics are simulated.
 */
export async function GET(_req: NextRequest) {
  try {
    if (!(await ensureDatabaseAwake())) {
      return NextResponse.json(
        { message: 'The database is waking up. Please retry.' },
        { status: 503 },
      );
    }
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);

    const [
      businesses,
      products,
      services,
      users,
      auditLogs,
      duplicateQueue,
      duplicateReviews,
      payments,
      plans,
      advertisingPackages,
      campaigns,
      settings,
      categories,
      events,
      subscriptions,
      verificationLogs,
    ] = await Promise.all([
      prisma.business.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { id: true, email: true, fullName: true, phone: true } },
          _count: { select: { products: true, services: true, analyticsEvents: true } },
        },
      }),
      prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        include: { business: { select: { id: true, name: true, slug: true, ownerId: true } } },
        take: 2000,
      }),
      prisma.service.findMany({
        orderBy: { createdAt: 'desc' },
        include: { business: { select: { id: true, name: true, slug: true, ownerId: true } } },
        take: 2000,
      }),
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          _count: { select: { businesses: true, payments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 250 }),
      prisma.business.findMany({
        where: { OR: [{ possibleDuplicate: true }, { status: 'PENDING_REVIEW' }] },
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { email: true, fullName: true } },
          duplicateReviews: { orderBy: { createdAt: 'desc' }, take: 3 },
        },
      }),
      prisma.businessDuplicateReview.findMany({
        where: { status: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        include: { business: { select: { id: true, name: true, city: true, ownerId: true } } },
      }),
      prisma.payment.findMany({ orderBy: { createdAt: 'desc' }, take: 250 }),
      prisma.plan.findMany({ orderBy: { priceMonthly: 'asc' } }),
      prisma.advertisingPackage.findMany({ orderBy: { priceXaf: 'asc' } }),
      prisma.advertisingCampaign.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          business: { select: { id: true, name: true, slug: true } },
          package: { select: { code: true, name: true } },
        },
        take: 100,
      }),
      prisma.platformSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.businessCategory.findMany({ orderBy: { label: 'asc' } }),
      prisma.analyticsEvent.findMany({
        where: { createdAt: { gte: since } },
        select: { eventType: true, city: true, createdAt: true },
        take: 20000,
      }),
      prisma.subscription.findMany({
        where: { status: 'ACTIVE' },
        include: { plan: { select: { code: true, name: true } }, seller: { select: { email: true } } },
      }),
      prisma.auditLog.findMany({
        where: { action: { in: [...VERIFICATION_ACTIONS] } },
        orderBy: { createdAt: 'desc' },
        take: 500,
      }),
    ]);

    const paid = payments.filter((payment) => payment.status === 'PAID');
    const revenueXaf = paid.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const pendingRevenueXaf = payments
      .filter((payment) => ['AWAITING_PAYMENT', 'PROCESSING'].includes(payment.status))
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

    const productQueue = products.filter((product) => product.moderationStatus === 'PENDING_REVIEW');
    const serviceQueue = services.filter((service) => service.moderationStatus === 'PENDING_REVIEW');

    // ---- Region distribution ----
    const regionMap = new Map<string, number>();
    const cityMap = new Map<string, number>();
    for (const business of businesses) {
      const region = business.region || 'Unspecified';
      regionMap.set(region, (regionMap.get(region) ?? 0) + 1);
      cityMap.set(business.city, (cityMap.get(business.city) ?? 0) + 1);
    }

    // ---- 14-day event series ----
    const days = 14;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    const series: { date: string; views: number; whatsapp: number; phone: number; website: number }[] =
      [];
    const index = new Map<string, (typeof series)[number]>();
    for (let i = 0; i < days; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      const entry = {
        date: day.toISOString().slice(0, 10),
        views: 0,
        whatsapp: 0,
        phone: 0,
        website: 0,
      };
      series.push(entry);
      index.set(entry.date, entry);
    }

    const totals = { views: 0, whatsapp: 0, phone: 0, website: 0 };
    for (const event of events) {
      const bucket = index.get(event.createdAt.toISOString().slice(0, 10));
      if (event.eventType === 'VIEW') {
        totals.views++;
        if (bucket) bucket.views++;
      } else if (event.eventType === 'WHATSAPP_CLICK') {
        totals.whatsapp++;
        if (bucket) bucket.whatsapp++;
      } else if (event.eventType === 'PHONE_CLICK') {
        totals.phone++;
        if (bucket) bucket.phone++;
      } else if (event.eventType === 'WEBSITE_CLICK') {
        totals.website++;
        if (bucket) bucket.website++;
      }
    }

    const categoryCounts = categories.map((category) => ({
      slug: category.slug,
      name: category.label,
      count: businesses.filter((business) => business.categorySlug === category.slug).length,
    }));

    // ---- Seller verification queue (AuditLog-backed, no extra model) ----
    const verificationLogsByBusiness = verificationLogs;
    const verificationMap = verificationStates(
      verificationLogsByBusiness,
      businesses.map((business) => business.id),
    );

    const verificationRequests = businesses
      .filter((business) => verificationMap[business.id]?.status === 'PENDING')
      .map((business) => {
        const state = verificationMap[business.id];
        const requestLog = verificationLogsByBusiness.find(
          (log) => log.targetId === business.id && log.action === 'VERIFICATION_REQUESTED',
        );
        const meta = parseVerificationMeta(requestLog?.metadata ?? null);
        return {
          businessId: business.id,
          name: business.name,
          slug: business.slug,
          city: business.city,
          region: business.region,
          alreadyVerified: business.verifiedBadge,
          owner: {
            email: business.owner.email,
            fullName: business.owner.fullName,
            phone: business.owner.phone,
          },
          requestedAt: state.requestedAt,
          note: state.note || meta.note || '',
          contactPhone: meta.contactPhone ?? business.phone ?? '',
          contactEmail: meta.contactEmail ?? business.email ?? '',
        };
      })
      .sort(
        (a, b) =>
          new Date(b.requestedAt ?? 0).getTime() - new Date(a.requestedAt ?? 0).getTime(),
      );

    const verificationDecisions = businesses
      .filter((business) =>
        ['APPROVED', 'REJECTED'].includes(verificationMap[business.id]?.status ?? ''),
      )
      .map((business) => {
        const state = verificationMap[business.id];
        return {
          businessId: business.id,
          name: business.name,
          slug: business.slug,
          city: business.city,
          status: state.status,
          requestedAt: state.requestedAt,
          decidedAt: state.decidedAt,
          note: state.note,
          decisionNote: state.decisionNote,
          reviewer: state.actorEmail,
        };
      })
      .sort(
        (a, b) => new Date(b.decidedAt ?? 0).getTime() - new Date(a.decidedAt ?? 0).getTime(),
      )
      .slice(0, 40);

    return NextResponse.json({
      ok: true,
      admin: { id: admin.id, email: admin.email, fullName: admin.fullName },
      stats: {
        totalBusinesses: businesses.length,
        activeBusinesses: businesses.filter((business) => business.status === 'ACTIVE').length,
        suspendedBusinesses: businesses.filter((business) => business.status === 'SUSPENDED').length,
        pendingBusinesses: businesses.filter((business) => business.status === 'PENDING_REVIEW').length,
        featuredBusinesses: businesses.filter((business) => business.isFeatured).length,
        verifiedBusinesses: businesses.filter((business) => business.verifiedBadge).length,
        totalProducts: products.length,
        totalServices: services.length,
        pendingListings: productQueue.length + serviceQueue.length,
        totalSellers: users.filter((user) => user.role === 'SELLER').length,
        totalUsers: users.length,
        pendingDuplicates: duplicateQueue.length,
        pendingReviews: duplicateReviews.length,
        revenueXaf,
        pendingRevenueXaf,
        paidOrders: paid.length,
        activeSubscriptions: subscriptions.length,
        pendingVerifications: verificationRequests.length,
        windowDays: 30,
      },
      signal: { totals, series, windowDays: days },
      businesses,
      products,
      services,
      moderationQueue: { products: productQueue, services: serviceQueue },
      users,
      duplicateQueue,
      duplicateReviews,
      payments,
      plans,
      advertisingPackages,
      campaigns,
      settings,
      categories: categoryCounts,
      geography: {
        regions: [...regionMap.entries()]
          .map(([region, count]) => ({ region, count }))
          .sort((a, b) => b.count - a.count),
        cities: [...cityMap.entries()]
          .map(([city, count]) => ({ city, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 40),
      },
      subscriptions,
      verification: {
        requests: verificationRequests,
        decisions: verificationDecisions,
        pending: verificationRequests.length,
      },
      auditLogs,
      generatedAt: new Date().toISOString(),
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
