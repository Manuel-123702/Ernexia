import crypto from 'crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/db/prisma';
import { isAuthorizedAdminEmail, normalizeEmail } from '@/lib/auth/admin-auth';
import type { User } from '@prisma/client';

const COOKIE_NAME = 'ernexia_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function secret(): string {
  return process.env.ERNEXIA_ADMIN_SECRET || process.env.SESSION_SECRET || 'ernexia-dev-secret';
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

function issueCookieValue(userId: string, sessionVersion: number): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `${userId}.${exp}.${sessionVersion}`;
  return `${payload}.${sign(payload)}`;
}

function readCookieValue(raw: string | undefined): { userId: string; version: number } | null {
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 4) return null;
  const [userId, expStr, verStr, sig] = parts;
  const payload = `${userId}.${expStr}.${verStr}`;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  if (Number(expStr) < Date.now()) return null;
  return { userId, version: Number(verStr) || 0 };
}

export function setSessionCookie(user: Pick<User, 'id' | 'sessionVersion'>) {
  cookies().set(COOKIE_NAME, issueCookieValue(user.id, user.sessionVersion), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<User | null> {
  const parsed = readCookieValue(cookies().get(COOKIE_NAME)?.value);
  if (!parsed) return null;
  const user = await prisma.user.findUnique({ where: { id: parsed.userId } });
  // sessionVersion mismatch => password was reset; cookie is revoked.
  if (!user || user.sessionVersion !== parsed.version) return null;
  return user;
}

/** Returns the user only if they are the authorized platform administrator. */
export async function getAdminUser(): Promise<User | null> {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN' || !isAuthorizedAdminEmail(normalizeEmail(user.email))) {
    return null;
  }
  return user;
}
