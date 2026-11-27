import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

try {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}

if (process.env.DATABASE_URL) {
  const u = new URL(process.env.DATABASE_URL);
  if (!u.searchParams.has('connect_timeout')) u.searchParams.set('connect_timeout', '30');
  if (!u.searchParams.has('pool_timeout')) u.searchParams.set('pool_timeout', '30');
  process.env.DATABASE_URL = u.toString();
}

const prisma = new PrismaClient();

async function warm() {
  for (let i = 0; i < 10; i++) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return;
    } catch (e) {
      console.log(`warmup attempt ${i + 1} failed, retrying...`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error('database unreachable after retries');
}

async function retry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  let last: unknown;
  for (let i = 0; i < 6; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.log(`${label} attempt ${i + 1} failed`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw last;
}

async function main() {
  await warm();
  const counts = await retry(
    () =>
      Promise.all([
        prisma.user.count(),
        prisma.business.count(),
        prisma.product.count(),
        prisma.service.count(),
        prisma.plan.count(),
        prisma.cameroonLocation.count(),
        prisma.businessCategory.count(),
        prisma.payment.count(),
        prisma.auditLog.count(),
      ]),
    'counts',
  );
  const [users, businesses, products, services, plans, locations, categories, payments, audit] = counts;
  console.log({ users, businesses, products, services, plans, locations, categories, payments, audit });
}

main().finally(() => prisma.$disconnect());
