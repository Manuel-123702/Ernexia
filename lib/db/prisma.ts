import { PrismaClient } from '@prisma/client';

/**
 * ERNEXIA Prisma client.
 *
 * Neon scales its compute to zero when idle. Waking a suspended endpoint can
 * take 15–25 seconds (measured), which is longer than Prisma's default 5s
 * connect timeout — that surfaces as a misleading P1001 "can't reach server"
 * even though TCP is open. We normalise the URL with a generous connect/pool
 * budget so the first query after idle resolves instead of failing.
 *
 * Public pages still wrap reads in short ceilings and fall back to the
 * editorial directory; they never wait on this budget.
 *
 * Secrets are never logged.
 */
function tunedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '45');
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20');
    // Neon's pooler resets connections when a client opens too many at once.
    // Five covers the dashboard fan-out without flooding the endpoint.
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '5');
    return url.toString();
  } catch {
    return raw;
  }
}

/** A single-connection client for background work, so it cannot starve the app pool. */
export function createBackgroundClient(): PrismaClient | null {
  const raw = process.env.DATABASE_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '45');
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20');
    url.searchParams.set('connection_limit', '1');
    return new PrismaClient({ datasources: { db: { url: url.toString() } } });
  } catch {
    return null;
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: tunedDatabaseUrl() } },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/** Retry a database read a few times — Neon cold starts are transient. */
export async function dbRetry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 1200): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (i + 1)));
      }
    }
  }
  throw lastError;
}

/**
 * Hard ceiling for a public read. The public site must never hang because a
 * managed database endpoint is unavailable; callers fall back to the
 * source-backed editorial directory instead.
 */
export function withDbTimeout<T>(promise: Promise<T>, ms = 6000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`Database read timed out after ${ms}ms`)),
        ms,
      );
      timer.unref?.();
    }),
  ]);
}

export async function databaseReachable(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

/** True for connectivity/pool failures, false for real application errors. */
export function isDatabaseUnavailable(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /can't reach database|connection pool|connection reset|timed out fetching|kind: (Closed|Io)|ECONNRESET|P1001|P2024/i.test(
    message,
  );
}

let wakePromise: Promise<boolean> | null = null;

/**
 * Neon's first pooled connection after a suspend reliably times out; the next
 * attempt succeeds (measured ~30s fail, ~13s success). Authenticated endpoints
 * call this once so a cold database produces a slow-but-successful login
 * instead of a spurious 500. Never used by public pages.
 */
export function ensureDatabaseAwake(): Promise<boolean> {
  if (wakePromise) return wakePromise;

  wakePromise = (async () => {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await prisma.$queryRaw`SELECT 1`;
        return true;
      } catch {
        if (attempt === 2) {
          wakePromise = null;
          return false;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
    return false;
  })();

  return wakePromise;
}
