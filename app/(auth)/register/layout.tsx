import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create account',
  description:
    'Create a free ERNEXIA seller account with up to 3 businesses, 5 products and 5 services.',
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
