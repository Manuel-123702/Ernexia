import crypto from 'crypto';

/**
 * Real payment providers for Cameroon.
 *
 * Nothing here marks an order paid. Providers only start a charge and produce
 * an authenticated event; `processVerifiedPaymentEvent` remains the single
 * place that activates entitlements, and it runs only after signature (or
 * server-to-server status) verification.
 */

export type ProviderCode = 'SANDBOX' | 'CAMPAY' | 'FLUTTERWAVE';

export interface ProviderConfig {
  code: ProviderCode;
  label: string;
  configured: boolean;
  /** Human-readable reason shown in the console when not configured. */
  missing: string[];
}

const SANDBOX_FLAG = 'PAYMENT_PROVIDER_SANDBOX';

export function sandboxEnabled(): boolean {
  return process.env[SANDBOX_FLAG] === 'true';
}

function env(name: string): string {
  return (process.env[name] ?? '').trim();
}

export function resolveProviderConfig(): ProviderConfig {
  const requested = env('PAYMENT_PROVIDER').toUpperCase();

  if (requested === 'CAMPAY') {
    const missing = ['CAMPAY_APP_ID', 'CAMPAY_APP_SECRET'].filter((key) => !env(key));
    return { code: 'CAMPAY', label: 'Campay', configured: missing.length === 0, missing };
  }

  if (requested === 'FLUTTERWAVE') {
    const missing = ['FLUTTERWAVE_SECRET_KEY'].filter((key) => !env(key));
    return { code: 'FLUTTERWAVE', label: 'Flutterwave', configured: missing.length === 0, missing };
  }

  if (requested === 'SANDBOX') {
    return {
      code: 'SANDBOX',
      label: 'ERNEXIA hosted sandbox',
      configured: sandboxEnabled(),
      missing: sandboxEnabled() ? [] : [SANDBOX_FLAG],
    };
  }

  // No explicit provider: the sandbox is usable only when its flag is on.
  return {
    code: 'SANDBOX',
    label: 'ERNEXIA hosted sandbox',
    configured: sandboxEnabled(),
    missing: sandboxEnabled() ? [] : ['PAYMENT_PROVIDER', SANDBOX_FLAG],
  };
}

export class PaymentProviderError extends Error {
  status: number;
  code: string;
  constructor(message: string, options: { status?: number; code?: string } = {}) {
    super(message);
    this.name = 'PaymentProviderError';
    this.status = options.status ?? 503;
    this.code = options.code ?? 'PROVIDER_ERROR';
  }
}

/* ────────────────────────────── Campay ────────────────────────────── */

function campayBaseUrl(): string {
  return env('CAMPAY_ENV') === 'prod' ? 'https://campay.net/api' : 'https://demo.campay.net/api';
}

async function campayToken(): Promise<string> {
  const response = await fetch(`${campayBaseUrl()}/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: env('CAMPAY_APP_ID'),
      password: env('CAMPAY_APP_SECRET'),
    }),
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new PaymentProviderError(`Campay token request failed (${response.status}).`, {
      status: 502,
      code: 'CAMPAY_TOKEN',
    });
  }
  const payload = (await response.json().catch(() => ({}))) as { token?: string };
  if (!payload.token) {
    throw new PaymentProviderError('Campay did not return an access token.', {
      status: 502,
      code: 'CAMPAY_TOKEN',
    });
  }
  return payload.token;
}

export interface CampayCollectResult {
  reference: string;
  ussdCode?: string;
  url?: string;
}

export async function campayCollect(input: {
  orderId: string;
  amount: number;
  phone: string;
  description: string;
}): Promise<CampayCollectResult> {
  const token = await campayToken();
  const response = await fetch(`${campayBaseUrl()}/collect/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({
      amount: String(input.amount),
      currency: 'XAF',
      from: input.phone,
      description: input.description.slice(0, 120),
      external_reference: input.orderId,
    }),
    cache: 'no-store',
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const detail = typeof payload.detail === 'string' ? payload.detail : `HTTP ${response.status}`;
    throw new PaymentProviderError(`Campay rejected the charge: ${detail}`, {
      status: 502,
      code: 'CAMPAY_COLLECT',
    });
  }

  const reference = String(payload.reference ?? '');
  if (!reference) {
    throw new PaymentProviderError('Campay returned no transaction reference.', {
      status: 502,
      code: 'CAMPAY_COLLECT',
    });
  }

  return {
    reference,
    ussdCode: typeof payload.ussd_code === 'string' ? payload.ussd_code : undefined,
    url: typeof payload.url === 'string' ? payload.url : undefined,
  };
}

/** Server-to-server truth check for a Campay transaction reference. */
export async function campayTransactionStatus(reference: string): Promise<{
  status: 'SUCCESSFUL' | 'FAILED' | 'PENDING';
  amount: number;
  currency: string;
  externalReference: string;
}> {
  const token = await campayToken();
  const response = await fetch(`${campayBaseUrl()}/transaction/${encodeURIComponent(reference)}/`, {
    headers: { Authorization: `Token ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new PaymentProviderError(`Campay status check failed (${response.status}).`, {
      status: 502,
      code: 'CAMPAY_STATUS',
    });
  }
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  const raw = String(payload.status ?? '').toUpperCase();
  const status = raw === 'SUCCESSFUL' ? 'SUCCESSFUL' : raw === 'FAILED' ? 'FAILED' : 'PENDING';
  return {
    status,
    amount: Number(payload.amount ?? 0),
    currency: String(payload.currency ?? 'XAF'),
    externalReference: String(payload.external_reference ?? ''),
  };
}

/* ──────────────────────────── Flutterwave ──────────────────────────── */

export async function flutterwaveCheckout(input: {
  orderId: string;
  amount: number;
  email: string;
  phone: string;
  name: string;
  description: string;
  redirectUrl: string;
}): Promise<{ link: string }> {
  const response = await fetch('https://api.flutterwave.com/v3/payments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env('FLUTTERWAVE_SECRET_KEY')}`,
    },
    body: JSON.stringify({
      tx_ref: input.orderId,
      amount: input.amount,
      currency: 'XAF',
      redirect_url: input.redirectUrl,
      customer: {
        email: input.email,
        phonenumber: input.phone,
        name: input.name,
      },
      customizations: {
        title: 'ERNEXIA',
        description: input.description.slice(0, 120),
      },
    }),
    cache: 'no-store',
  });

  const payload = (await response.json().catch(() => ({}))) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  };

  if (!response.ok || payload.status !== 'success' || !payload.data?.link) {
    throw new PaymentProviderError(
      `Flutterwave rejected the checkout: ${payload.message ?? `HTTP ${response.status}`}`,
      { status: 502, code: 'FLUTTERWAVE_CHECKOUT' },
    );
  }

  return { link: payload.data.link };
}

/* ──────────────────────────── Webhooks ─────────────────────────────── */

export interface NormalizedPaymentEvent {
  eventId: string;
  orderId: string;
  amount: number;
  currency: string;
  providerRef: string;
  status: 'PAID' | 'FAILED';
}

export type WebhookResult =
  | { ok: true; provider: ProviderCode; event: NormalizedPaymentEvent }
  | { ok: false; provider: ProviderCode; reason: string; status: number };

/**
 * Flutterwave authenticates webhooks with a shared `verif-hash` header. The
 * payload carries `tx_ref` (our orderId) and a provider status we translate.
 */
export async function parseFlutterwaveWebhook(
  rawBody: string,
  headers: Headers,
): Promise<WebhookResult> {
  const expected = env('FLUTTERWAVE_WEBHOOK_SECRET_HASH');
  const provided = headers.get('verif-hash') ?? '';
  if (!expected) {
    return { ok: false, provider: 'FLUTTERWAVE', reason: 'Webhook secret hash not configured', status: 503 };
  }
  if (!provided || provided.length !== expected.length) {
    return { ok: false, provider: 'FLUTTERWAVE', reason: 'Invalid verif-hash', status: 401 };
  }
  if (!crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) {
    return { ok: false, provider: 'FLUTTERWAVE', reason: 'Invalid verif-hash', status: 401 };
  }

  let body: any;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { ok: false, provider: 'FLUTTERWAVE', reason: 'Invalid JSON', status: 400 };
  }

  const data = body?.data ?? body;
  const orderId = String(data?.tx_ref ?? '');
  const providerRef = String(data?.flw_ref ?? data?.id ?? '');
  const amount = Number(data?.amount ?? 0);
  const currency = String(data?.currency ?? 'XAF');
  const statusRaw = String(data?.status ?? '').toLowerCase();

  if (!orderId || !Number.isFinite(amount)) {
    return { ok: false, provider: 'FLUTTERWAVE', reason: 'Missing order reference or amount', status: 400 };
  }

  return {
    ok: true,
    provider: 'FLUTTERWAVE',
    event: {
      eventId: `flw_${data?.id ?? `${orderId}_${Date.now()}`}`,
      orderId,
      amount,
      currency,
      providerRef,
      status: statusRaw === 'successful' ? 'PAID' : 'FAILED',
    },
  };
}

/**
 * Campay does not publish a stable HMAC scheme, so two checks are applied:
 * an optional shared secret (header or query) plus an authoritative
 * server-to-server status lookup before anything is activated.
 */
export async function parseCampayWebhook(
  rawBody: string,
  headers: Headers,
  url: URL,
): Promise<WebhookResult> {
  const secret = env('CAMPAY_WEBHOOK_SECRET');
  if (secret) {
    const provided =
      headers.get('x-campay-signature') ??
      headers.get('x-ernexia-signature') ??
      url.searchParams.get('signature') ??
      '';
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const normalised = provided.startsWith('sha256=') ? provided.slice(7) : provided;
    if (
      !normalised ||
      normalised.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(normalised), Buffer.from(expected))
    ) {
      return { ok: false, provider: 'CAMPAY', reason: 'Invalid Campay signature', status: 401 };
    }
  }

  let body: any;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { ok: false, provider: 'CAMPAY', reason: 'Invalid JSON', status: 400 };
  }

  const reference = String(body?.reference ?? '');
  const orderId = String(body?.external_reference ?? body?.externalReference ?? '');
  if (!reference || !orderId) {
    return { ok: false, provider: 'CAMPAY', reason: 'Missing reference or external_reference', status: 400 };
  }

  const config = resolveProviderConfig();
  if (config.code !== 'CAMPAY' || !config.configured) {
    return { ok: false, provider: 'CAMPAY', reason: 'Campay is not configured on this deployment', status: 503 };
  }

  // Trust the provider API, not the posted body.
  const truth = await campayTransactionStatus(reference);
  if (truth.externalReference && truth.externalReference !== orderId) {
    return { ok: false, provider: 'CAMPAY', reason: 'Reference/order mismatch', status: 400 };
  }
  if (truth.status === 'PENDING') {
    return { ok: false, provider: 'CAMPAY', reason: 'Transaction still pending at Campay', status: 409 };
  }

  return {
    ok: true,
    provider: 'CAMPAY',
    event: {
      eventId: `campay_${reference}`,
      orderId,
      amount: truth.amount || Number(body?.amount ?? 0),
      currency: truth.currency || String(body?.currency ?? 'XAF'),
      providerRef: reference,
      status: truth.status === 'SUCCESSFUL' ? 'PAID' : 'FAILED',
    },
  };
}
