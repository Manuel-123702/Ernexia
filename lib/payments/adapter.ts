import crypto from 'crypto';
import { resolveProviderConfig, type ProviderCode } from '@/lib/payments/providers';

export type PaymentMethodType = 'MTN_MOMO' | 'ORANGE_MONEY' | 'CARD' | 'HOSTED_LINK';

export interface CreatePaymentSessionParams {
  orderId: string;
  sellerId: string;
  sellerEmail: string;
  sellerPhone: string;
  businessId?: string;
  amountXaf: number;
  itemType: 'SUBSCRIPTION' | 'ADDON' | 'ADVERTISING';
  planCode?: string;
  description: string;
  returnUrl: string;
}

export interface PaymentSessionResult {
  paymentId: string;
  orderId: string;
  checkoutUrl: string;
  provider: ProviderCode;
  amount: number;
  currency: string;
  status: 'AWAITING_PAYMENT' | 'CREATED';
}

export interface WebhookVerificationResult {
  isValid: boolean;
  orderId: string;
  amount: number;
  currency: string;
  providerRef: string;
  status: 'PAID' | 'FAILED';
  errorMessage?: string;
}

/**
 * Provider-agnostic payment orchestrator.
 *
 * Order creation is always local: it returns the internal hosted checkout so
 * the buyer can pick a method and a number. The actual charge is started by
 * `POST /api/payments/initiate`, which talks to Campay or Flutterwave.
 * Activation happens only in `processVerifiedPaymentEvent` after a verified
 * provider event.
 */
export class PaymentAdapter {
  private static webhookSecret =
    process.env.ERNEXIA_PAYMENT_WEBHOOK_SECRET || 'ernexia_dev_webhook_secret_key_2026';

  public static activeProvider() {
    return resolveProviderConfig();
  }

  public static createCheckoutSession(params: CreatePaymentSessionParams): PaymentSessionResult {
    const provider = resolveProviderConfig();
    return {
      paymentId: `pay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      orderId: params.orderId,
      checkoutUrl: `/checkout/${params.orderId}`,
      provider: provider.code,
      amount: params.amountXaf,
      currency: 'XAF',
      status: 'AWAITING_PAYMENT',
    };
  }

  /**
   * HMAC shared-secret check used by the sandbox simulator and the internal
   * webhook contract. Real providers use their own schemes in `providers.ts`.
   */
  public static verifyWebhookSignature(payload: string, signatureHeader: string): boolean {
    if (!signatureHeader) return false;
    try {
      const expected = crypto.createHmac('sha256', this.webhookSecret).update(payload).digest('hex');
      const normalised = signatureHeader.startsWith('sha256=')
        ? signatureHeader.slice(7)
        : signatureHeader;
      if (normalised.length !== expected.length) return false;
      return crypto.timingSafeEqual(Buffer.from(normalised), Buffer.from(expected));
    } catch {
      return false;
    }
  }
}
