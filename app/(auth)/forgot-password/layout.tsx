import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Recover access',
  description: 'Recover your ERNEXIA seller account using your three security questions.',
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
