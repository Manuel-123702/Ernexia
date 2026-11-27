import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Administrator access',
  description: 'Restricted ERNEXIA administrator sign-in.',
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
