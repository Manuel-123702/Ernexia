import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';

const CAMPAIGN_STATUSES = [
  'DRAFT',
  'PENDING_PAYMENT',
  'PENDING_APPROVAL',
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
  'REJECTED',
] as const;

function parseDate(value: unknown): Date | null {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Create an advertising campaign for a business. */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const body = await req.json();
    const { businessId, packageId, title, subtitle, targetCity, bannerUrl, startsAt, endsAt, status } =
      body;

    if (!businessId || !packageId || !title) {
      return NextResponse.json(
        { message: 'Business, package and title are required.' },
        { status: 400 },
      );
    }

    const [business, pkg] = await Promise.all([
      prisma.business.findUnique({ where: { id: String(businessId) } }),
      prisma.advertisingPackage.findUnique({ where: { id: String(packageId) } }),
    ]);

    if (!business) return NextResponse.json({ message: 'Business not found.' }, { status: 404 });
    if (!pkg) return NextResponse.json({ message: 'Advertising package not found.' }, { status: 404 });

    const campaign = await prisma.advertisingCampaign.create({
      data: {
        businessId: business.id,
        packageId: pkg.id,
        title: String(title).trim().slice(0, 120),
        subtitle: subtitle ? String(subtitle).slice(0, 240) : null,
        targetCity: targetCity ? String(targetCity).slice(0, 80) : null,
        bannerUrl: bannerUrl ? String(bannerUrl).slice(0, 500) : null,
        status: CAMPAIGN_STATUSES.includes(status) ? status : 'DRAFT',
        startsAt: parseDate(startsAt),
        endsAt: parseDate(endsAt),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_CAMPAIGN_CREATED',
        targetType: 'ADVERTISING',
        targetId: campaign.id,
        metadata: `Created campaign '${campaign.title}' for '${business.name}'`,
      },
    });

    return NextResponse.json({ ok: true, campaign });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

/** Update a campaign status or an advertising package's commercial terms. */
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const body = await req.json();
    const entity = body.entity === 'package' ? 'package' : 'campaign';

    if (entity === 'campaign') {
      const campaignId = String(body.campaignId || '');
      if (!campaignId) {
        return NextResponse.json({ message: 'Campaign ID is required.' }, { status: 400 });
      }
      const existing = await prisma.advertisingCampaign.findUnique({ where: { id: campaignId } });
      if (!existing) {
        return NextResponse.json({ message: 'Campaign not found.' }, { status: 404 });
      }

      const data: Record<string, unknown> = {};
      if (body.status !== undefined) {
        if (!CAMPAIGN_STATUSES.includes(body.status)) {
          return NextResponse.json({ message: 'Invalid campaign status.' }, { status: 400 });
        }
        data.status = body.status;
        if (body.status === 'ACTIVE' && !existing.startsAt) data.startsAt = new Date();
      }
      if (body.title !== undefined) data.title = String(body.title).trim().slice(0, 120);
      if (body.subtitle !== undefined) data.subtitle = String(body.subtitle || '').slice(0, 240);
      if (body.targetCity !== undefined) data.targetCity = String(body.targetCity || '').slice(0, 80);
      if (body.endsAt !== undefined) data.endsAt = parseDate(body.endsAt);

      if (Object.keys(data).length === 0) {
        return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
      }

      const campaign = await prisma.advertisingCampaign.update({
        where: { id: campaignId },
        data,
      });

      await prisma.auditLog.create({
        data: {
          actorId: admin.id,
          actorEmail: admin.email,
          action: 'ADMIN_CAMPAIGN_UPDATED',
          targetType: 'ADVERTISING',
          targetId: campaignId,
          metadata: `Updated campaign '${existing.title}' — ${Object.keys(data).join(', ')}`,
        },
      });

      return NextResponse.json({ ok: true, campaign });
    }

    const packageId = String(body.packageId || '');
    if (!packageId) {
      return NextResponse.json({ message: 'Package ID is required.' }, { status: 400 });
    }
    const existing = await prisma.advertisingPackage.findUnique({ where: { id: packageId } });
    if (!existing) {
      return NextResponse.json({ message: 'Package not found.' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.priceXaf !== undefined) {
      const price = Number(body.priceXaf);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json({ message: 'Price must be a positive number.' }, { status: 400 });
      }
      data.priceXaf = price;
    }
    if (body.durationDays !== undefined) {
      const duration = Math.floor(Number(body.durationDays));
      if (!Number.isFinite(duration) || duration <= 0) {
        return NextResponse.json({ message: 'Duration must be at least one day.' }, { status: 400 });
      }
      data.durationDays = duration;
    }
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.description !== undefined)
      data.description = String(body.description).slice(0, 300);

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 400 });
    }

    const pkg = await prisma.advertisingPackage.update({ where: { id: packageId }, data });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_AD_PACKAGE_UPDATED',
        targetType: 'ADVERTISING',
        targetId: packageId,
        metadata: `Updated advertising package '${existing.code}'`,
      },
    });

    return NextResponse.json({ ok: true, package: pkg });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

/** Remove a campaign permanently. */
export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const { campaignId } = await req.json();
    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required.' }, { status: 400 });
    }

    const campaign = await prisma.advertisingCampaign.findUnique({
      where: { id: String(campaignId) },
    });
    if (!campaign) {
      return NextResponse.json({ message: 'Campaign not found.' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          actorEmail: admin.email,
          action: 'ADMIN_CAMPAIGN_DELETED',
          targetType: 'ADVERTISING',
          targetId: campaign.id,
          metadata: `Deleted campaign '${campaign.title}'`,
        },
      });
      await tx.advertisingCampaign.delete({ where: { id: campaign.id } });
    });

    return NextResponse.json({ ok: true, deletedId: campaign.id });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
