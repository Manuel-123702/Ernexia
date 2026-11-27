import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin, isResponse } from '@/lib/auth/guards';
import { SETTING_CATALOG } from '@/lib/constants/settings';

/** Read the effective platform settings (defaults merged with database overrides). */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const rows = await prisma.platformSetting.findMany();
    const map = new Map(rows.map((row) => [row.key, row]));

    return NextResponse.json({
      ok: true,
      settings: SETTING_CATALOG.map((entry) => ({
        ...entry,
        value: map.get(entry.key)?.value ?? entry.value,
        updatedAt: map.get(entry.key)?.updatedAt ?? null,
        persisted: map.has(entry.key),
      })),
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

/** Upsert platform settings. Unknown keys are rejected to keep configuration auditable. */
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (isResponse(admin)) return admin;

    const body = await req.json();
    const entries = Array.isArray(body.settings) ? body.settings : [body];
    if (entries.length === 0 || entries.length > 30) {
      return NextResponse.json({ message: 'No settings supplied.' }, { status: 400 });
    }

    const allowed = new Map(SETTING_CATALOG.map((entry) => [entry.key, entry]));
    const applied: string[] = [];

    for (const entry of entries) {
      const key = String(entry?.key ?? '');
      const definition = allowed.get(key);
      if (!definition) {
        return NextResponse.json({ message: `Unknown setting '${key}'.` }, { status: 400 });
      }
      let value = String(entry?.value ?? '').trim();
      if (definition.type === 'boolean' && !['true', 'false'].includes(value)) {
        return NextResponse.json(
          { message: `Setting '${key}' expects true or false.` },
          { status: 400 },
        );
      }
      if (definition.type === 'number') {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) {
          return NextResponse.json({ message: `Setting '${key}' expects a number.` }, { status: 400 });
        }
        value = String(numeric);
      }
      value = value.slice(0, 1000);

      await prisma.platformSetting.upsert({
        where: { key },
        update: { value, description: definition.description },
        create: { key, value, description: definition.description },
      });
      applied.push(key);
    }

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_SETTINGS_UPDATED',
        targetType: 'SETTINGS',
        targetId: 'platform',
        metadata: `Updated settings: ${applied.join(', ')}`,
      },
    });

    return NextResponse.json({ ok: true, applied });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
