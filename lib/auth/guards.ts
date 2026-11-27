import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getSessionUser, getAdminUser } from '@/lib/auth/session';
import type { User } from '@prisma/client';

/** Returns the authenticated seller user or a 401 response. */
export async function requireSeller(): Promise<User | NextResponse> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  }
  return user;
}

/** Returns the authenticated platform admin or a 403 response. */
export async function requireAdmin(): Promise<User | NextResponse> {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json(
      { message: 'Forbidden: Restricted to the platform administrator.' },
      { status: 403 },
    );
  }
  return admin;
}

export function isResponse(value: User | NextResponse): value is NextResponse {
  return value instanceof NextResponse;
}

/** Verify the seller owns the given business. */
export async function assertBusinessOwnership(user: User, businessId: string) {
  const business = await prisma.business.findUnique({ where: { id: businessId } });
  if (!business || business.ownerId !== user.id) return null;
  return business;
}

/** Active subscription + plan limits for a seller (DB-driven, admin-configurable). */
export async function getSellerPlan(userId: string) {
  const sub = await prisma.subscription.findFirst({
    where: { sellerId: userId, status: 'ACTIVE' },
    include: { plan: true },
    orderBy: { createdAt: 'desc' },
  });
  const plan =
    sub?.plan ??
    (await prisma.plan.findUnique({ where: { code: 'FREE' } }));
  return { subscription: sub, plan };
}
