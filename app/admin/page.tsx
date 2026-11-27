import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth/session';
import { isDatabaseUnavailable } from '@/lib/db/prisma';
import { ConsoleWake } from '@/components/nova/console-wake';
import { AdminConsole } from '@/components/nova/admin/admin-console';

export const metadata: Metadata = {
  title: 'Mission Control',
  description: 'ERNEXIA platform administration.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let admin;
  try {
    admin = await getAdminUser();
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return <ConsoleWake area="Mission control" retryHref="/admin" />;
    }
    throw error;
  }

  if (!admin) redirect('/admin/login');
  return <AdminConsole />;
}
