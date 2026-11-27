import type { Metadata } from 'next';
import { CheckoutConsole } from '@/components/nova/checkout/checkout-console';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Secure hosted checkout for ERNEXIA plans and advertising placements.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default function CheckoutPage({ params }: { params: { orderId: string } }) {
  return <CheckoutConsole orderId={params.orderId} />;
}
