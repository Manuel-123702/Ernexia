import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage your ERNEXIA businesses, products, services and plan.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
