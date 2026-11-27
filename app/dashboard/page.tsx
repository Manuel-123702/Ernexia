import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getPublicPlans } from '@/lib/data/plans';
import { isDatabaseUnavailable } from '@/lib/db/prisma';
import { ConsoleWake } from '@/components/nova/console-wake';
import { SellerConsole } from '@/components/nova/dashboard/seller-console';

export const metadata: Metadata = {
  title: 'Seller Console',
  description: 'Manage your ERNEXIA businesses, products, services, analytics and plan.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let user;
  try {
    user = await getSessionUser();
  } catch (error) {
    // A cold Neon compute is not an authorisation failure, so show an honest
    // retry screen instead of a raw 500.
    if (isDatabaseUnavailable(error)) {
      return <ConsoleWake area="Seller console" retryHref="/dashboard" />;
    }
    throw error;
  }

  if (!user) redirect('/login?next=/dashboard');

  let plans;
  try {
    plans = await getPublicPlans();
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return <ConsoleWake area="Seller console" retryHref="/dashboard" />;
    }
    throw error;
  }

  return <SellerConsole plans={plans} />;
}
