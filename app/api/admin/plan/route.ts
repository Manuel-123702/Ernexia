import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';

const NUMERIC_FIELDS = [
  'priceMonthly',
  'priceYearly',
  'maxBusinesses',
  'maxProductsPerBusiness',
  'maxServicesPerBusiness',
] as const;

const BOOLEAN_FIELDS = [
  'isFeaturedEligible',
  'advancedAnalytics',
  'isPopular',
  'isActive',
] as const;

/** Update plan pricing and entitlements. Changes apply to new subscriptions immediately. */
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const body = await req.json();
    const planId = String(body.planId || '');
    if (!planId) {
      return NextResponse.json({ message: 'Plan ID is required.' }, { status: 400 });
    }

    const existing = await prisma.plan.findUnique({ where: { id: planId } });
    if (!existing) {
      return NextResponse.json({ message: 'Plan not found.' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim().slice(0, 60);
    if (body.description !== undefined)
      data.description = String(body.description).trim().slice(0, 240);

    for (const field of NUMERIC_FIELDS) {
      if (body[field] === undefined) continue;
      const value = Number(body[field]);
      if (!Number.isFinite(value) || value < 0) {
        return NextResponse.json({ message: `${field} must be a positive number.` }, { status: 400 });
      }
      data[field] = field.startsWith('max') ? Math.floor(value) : value;
    }

    for (const field of BOOLEAN_FIELDS) {
      if (body[field] !== undefined) data[field] = Boolean(body[field]);
    }

    // The free tier must remain genuinely free.
    if (existing.code === 'FREE') {
      if (data.priceMonthly !== undefined) data.priceMonthly = 0;
      if (data.priceYearly !== undefined) data.priceYearly = 0;
      if (data.isActive !== undefined) data.isActive = true;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    const updated = await prisma.plan.update({ where: { id: planId }, data });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_PLAN_UPDATED',
        targetType: 'PLAN',
        targetId: planId,
        metadata: `Updated plan '${existing.code}' — ${Object.keys(data).join(', ')}`,
      },
    });

    return NextResponse.json({ ok: true, plan: updated });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
