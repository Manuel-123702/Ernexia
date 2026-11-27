'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  Fingerprint,
  Info,
  Loader2,
  LockKeyhole,
  MessageCircle,
  Phone,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { toast } from 'sonner';
import { Atmosphere } from '@/components/nova/atmosphere';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { focusFirstInvalid } from '@/lib/form-utils';
import { formatDate, formatXAF } from '@/lib/format';

type Method = 'MTN_MOMO' | 'ORANGE_MONEY' | 'CARD';

interface OrderPlan {
  code: string;
  name: string;
  description: string;
  maxBusinesses: number;
  maxProductsPerBusiness: number;
  maxServicesPerBusiness: number;
  featuredEligible: boolean;
  advancedAnalytics: boolean;
}

interface Order {
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  itemType: string;
  provider: string;
  description: string;
  interval: string;
  plan: OrderPlan | null;
  business: { name: string; slug: string; city: string } | null;
  seller: { name: string; email: string | null };
  createdAt: string;
  verifiedAt: string | null;
  sandboxEnabled: boolean;
  providerConfigured: boolean;
  providerLabel?: string;
  providerCode?: string;
  providerMissing?: string[];
}

const METHODS: {
  id: Method;
  label: string;
  sub: string;
  accent: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'MTN_MOMO',
    label: 'MTN MoMo',
    sub: 'Mobile money',
    accent: '#FFC531',
    icon: Smartphone,
  },
  {
    id: 'ORANGE_MONEY',
    label: 'Orange Money',
    sub: 'Mobile money',
    accent: '#FF7A1A',
    icon: Wifi,
  },
  {
    id: 'CARD',
    label: 'Bank card',
    sub: 'Visa · GIMAC',
    accent: '#3FE0FF',
    icon: CreditCard,
  },
];

const STEPS = [
  { key: 'created', label: 'Order created', icon: Receipt },
  { key: 'pending', label: 'Awaiting payment', icon: Clock3 },
  { key: 'verified', label: 'Provider verification', icon: ShieldCheck },
  { key: 'active', label: 'Entitlements active', icon: Sparkles },
] as const;

function stepIndex(status: string): number {
  switch (status) {
    case 'PAID':
    case 'SUCCEEDED':
      return 3;
    case 'PROCESSING':
      return 2;
    case 'FAILED':
    case 'CANCELLED':
    case 'REFUNDED':
      return 1;
    default:
      return 1;
  }
}

function statusCopy(status: string): { label: string; tone: string } {
  switch (status) {
    case 'PAID':
      return { label: 'Payment verified', tone: 'text-[var(--nova-lime)]' };
    case 'PROCESSING':
      return { label: 'Provider processing', tone: 'text-[var(--nova-solar)]' };
    case 'FAILED':
      return { label: 'Payment failed', tone: 'text-[var(--nova-rose)]' };
    case 'CANCELLED':
      return { label: 'Order cancelled', tone: 'text-[var(--nova-faint)]' };
    case 'REFUNDED':
      return { label: 'Refunded', tone: 'text-[var(--nova-cyan)]' };
    default:
      return { label: 'Awaiting payment', tone: 'text-[var(--nova-solar)]' };
  }
}

export function CheckoutConsole({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [method, setMethod] = useState<Method>('MTN_MOMO');
  const [phoneNumber, setPhoneNumber] = useState('+237 6 ');
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [polling, setPolling] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const response = await fetch(`/api/payments/order/${orderId}`, { cache: 'no-store' });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (mounted.current) setLoadError(payload.message ?? 'This order could not be found.');
          return;
        }
        if (mounted.current) {
          setOrder(payload.order as Order);
          setLoadError('');
        }
      } catch {
        if (mounted.current) setLoadError('Network error while loading this order.');
      } finally {
        if (mounted.current) setLoading(false);
      }
    },
    [orderId],
  );

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [load]);

  const poll = useCallback(
    async (attempt = 0) => {
      if (!mounted.current) return;
      setPolling(true);
      try {
        const response = await fetch(`/api/payments/order/${orderId}`, { cache: 'no-store' });
        const payload = await response.json().catch(() => ({}));
        if (response.ok && payload.order) {
          const next = payload.order as Order;
          setOrder(next);
          if (next.status === 'PAID' || next.status === 'FAILED' || next.status === 'REFUNDED') {
            setPolling(false);
            return;
          }
        }
      } catch {
        // Keep polling silently; transient network errors are expected.
      }
      if (attempt < 10 && mounted.current) {
        pollTimer.current = setTimeout(() => void poll(attempt + 1), 2000);
      } else if (mounted.current) {
        setPolling(false);
      }
    },
    [orderId],
  );

  const paid = order ? ['PAID', 'SUCCEEDED'].includes(order.status) : false;
  const failed = order ? ['FAILED', 'CANCELLED', 'REFUNDED'].includes(order.status) : false;

  async function pay(event: React.FormEvent) {
    event.preventDefault();
    if (!order) return;
    setFormError('');
    setPhoneError('');
    const digits = phoneNumber.replace(/\D/g, '');
    if (method !== 'CARD' && digits.length < 9) {
      setPhoneError('Enter the mobile money number that will receive the payment prompt.');
      focusFirstInvalid(['checkout-phone']);
      return;
    }
    setProcessing(true);
    try {
      if (!order.sandboxEnabled) {
        // Real provider: start the charge, then either redirect or wait for
        // the USSD prompt to be approved. Activation still comes from the
        // provider webhook, never from this response.
        const response = await fetch('/api/payments/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: order.orderId, method, phone: phoneNumber }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.ok) {
          setFormError(payload.message ?? 'The payment provider rejected this request.');
          return;
        }
        if (payload.mode === 'REDIRECT' && typeof payload.url === 'string') {
          toast.success('Redirecting to the secure payment page');
          window.location.href = payload.url;
          return;
        }
        toast.success('Check your phone', {
          description:
            payload.message ?? 'Approve the payment prompt. The order confirms itself once verified.',
        });
        await load(true);
        void poll();
        return;
      }

      const response = await fetch('/api/payments/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.orderId, outcome: 'PAID', method }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok) {
        setFormError(payload.message ?? 'The payment provider rejected this request.');
        return;
      }
      toast.success('Provider confirmation received', {
        description: 'Your entitlements are being activated by the verified webhook pipeline.',
      });
      await load(true);
      void poll();
    } catch {
      setFormError('Network error while contacting the payment provider.');
    } finally {
      setProcessing(false);
    }
  }

  const currentStep = order ? stepIndex(order.status) : 1;
  const copy = order ? statusCopy(order.status) : statusCopy('AWAITING_PAYMENT');

  const unlockRows = useMemo(() => {
    if (!order?.plan) {
      return [
        'Placement confirmed only after verified payment',
        'Full audit trail for every order',
        'Support escalation on any payment dispute',
      ];
    }
    return [
      `${order.plan.maxBusinesses} businesses on your account`,
      `${order.plan.maxProductsPerBusiness} products per business`,
      `${order.plan.maxServicesPerBusiness} services per business`,
      order.plan.advancedAnalytics ? 'Advanced analytics unlocked' : 'Standard analytics',
      order.plan.featuredEligible ? 'Featured placement eligibility' : 'Standard placement',
    ];
  }, [order]);

  if (loading) {
    return (
      <div className="nova-page relative min-h-screen">
        <Atmosphere />
        <div className="relative mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4">
          <div className="w-full space-y-3">
            <div className="skeleton mx-auto h-8 w-56 rounded-xl" />
            <div className="skeleton mx-auto h-4 w-72 rounded-lg" />
            <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="skeleton h-80 rounded-3xl" />
              <div className="skeleton h-80 rounded-3xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="nova-page relative flex min-h-screen items-center justify-center px-4">
        <Atmosphere />
        <div className="panel relative w-full max-w-md p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-rose)]/12 text-[var(--nova-rose)]">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <h1 className="mt-3 font-display text-lg font-semibold text-[var(--nova-text)]">
            Checkout unavailable
          </h1>
          <p className="mt-1 text-[0.78rem] leading-relaxed text-[var(--nova-muted)]">
            {loadError || 'This order could not be found.'}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => load()} className="btn btn-signal text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Retry
            </button>
            <Link href="/dashboard" className="btn btn-ghost text-xs">
              Back to console
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="nova-page relative min-h-screen">
      <Atmosphere />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-3 py-2 text-[0.68rem] font-semibold text-[var(--nova-muted)] backdrop-blur transition-colors hover:text-[var(--nova-cyan)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Seller console
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-2.5 py-2 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
              <LockKeyhole className="h-3 w-3 text-[var(--nova-lime)]" />
              Secure hosted checkout
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-2.5 py-2 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-cyan)]"
            >
              ERNEXIA
            </Link>
          </div>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.12fr_0.88fr]">
          {/* ── Order summary ─────────────────────────────────────────── */}
          <section className="panel relative overflow-hidden p-5 sm:p-6">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-1"
              style={{ background: 'linear-gradient(90deg,#3FE0FF,#B06BFF,#FF9A1F)' }}
            />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="eyebrow">
                  <Receipt className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                  Order summary
                </span>
                <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-[var(--nova-text)] sm:text-3xl">
                  {order.plan ? (
                    <>
                      Upgrade to <span className="text-aurora">{order.plan.name}</span>
                    </>
                  ) : (
                    order.description
                  )}
                </h1>
                <p className="mt-1 max-w-md text-[0.78rem] leading-relaxed text-[var(--nova-muted)]">
                  {order.plan?.description ||
                    'Advertising placement billed to your ERNEXIA seller account.'}
                </p>
              </div>
              <span className={`chip ${paid ? 'chip-lime' : failed ? 'chip-rose' : 'chip-solar'}`}>
                {paid ? <CheckCircle2 className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}
                {copy.label}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
              <div>
                <p className="text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                  Amount due
                </p>
                <p className="mt-1 font-display text-3xl font-semibold leading-none text-[var(--nova-text)]">
                  {formatXAF(order.amount)}
                </p>
                <p className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
                  {order.interval === 'yearly' ? 'Billed yearly' : 'Billed monthly'} · {order.currency}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                  Order
                </p>
                <p className="mt-1 break-all font-mono text-[0.62rem] text-[var(--nova-text-soft)]">
                  {order.orderId}
                </p>
                <p className="text-[0.58rem] text-[var(--nova-faint)]">
                  Created {formatDate(order.createdAt)}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--nova-line)] p-3">
                <dt className="inline-flex items-center gap-1 text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  <Fingerprint className="h-3 w-3" /> Account
                </dt>
                <dd className="mt-1 truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                  {order.seller.name}
                </dd>
                <dd className="truncate text-[0.6rem] text-[var(--nova-faint)]">
                  {order.seller.email ?? 'verified seller'}
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--nova-line)] p-3">
                <dt className="inline-flex items-center gap-1 text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                  <Building2 className="h-3 w-3" /> Business context
                </dt>
                <dd className="mt-1 truncate text-[0.72rem] font-semibold text-[var(--nova-text)]">
                  {order.business?.name ?? 'Account-wide purchase'}
                </dd>
                <dd className="truncate text-[0.6rem] text-[var(--nova-faint)]">
                  {order.business?.city ?? 'Applies to every business you own'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-ink)]/30 p-3.5">
              <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[var(--nova-faint)]">
                What unlocks after verification
              </p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {unlockRows.map((row) => (
                  <li
                    key={row}
                    className="inline-flex items-start gap-1.5 text-[0.68rem] leading-snug text-[var(--nova-muted)]"
                  >
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-lime)]" />
                    {row}
                  </li>
                ))}
              </ul>
            </div>

            <ol className="mt-5 grid grid-cols-4 gap-1.5">
              {STEPS.map((step, index) => {
                const done = index <= currentStep && !failed;
                const active = index === currentStep && !failed;
                return (
                  <li key={step.key} className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[0.56rem] ${
                          done
                            ? 'border-[var(--nova-cyan)]/40 bg-[var(--nova-cyan)]/12 text-[var(--nova-cyan)]'
                            : 'border-[var(--nova-line)] text-[var(--nova-faint)]'
                        }`}
                      >
                        {index < currentStep || paid ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <step.icon className="h-3 w-3" />
                        )}
                      </span>
                      <span
                        className={`truncate text-[0.54rem] font-bold uppercase tracking-[0.08em] ${
                          active ? 'text-[var(--nova-text)]' : 'text-[var(--nova-faint)]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mt-4 inline-flex items-start gap-1.5 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
              <Info className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-cyan)]" />
              ERNEXIA never stores card or mobile money credentials. Orders are recognised only after
              the provider webhook is signature-verified and matched to this exact order.
            </p>
          </section>

          {/* ── Payment panel ─────────────────────────────────────────── */}
          <section className="panel flex flex-col p-5 sm:p-6">
            {paid ? (
              <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/12 text-[var(--nova-lime)]">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-[var(--nova-text)]">
                  Payment verified
                </h2>
                <p className="mt-1.5 max-w-xs text-[0.76rem] leading-relaxed text-[var(--nova-muted)]">
                  {formatXAF(order.amount)} was confirmed by the provider for{' '}
                  {order.plan?.name ?? order.description}. Your entitlements are live now.
                </p>
                {order.verifiedAt ? (
                  <p className="mt-1 text-[0.6rem] text-[var(--nova-faint)]">
                    Verified {formatDate(order.verifiedAt)}
                  </p>
                ) : null}
                <div className="mt-5 w-full space-y-2">
                  <Link href="/dashboard" className="btn btn-signal w-full text-xs">
                    Open seller console
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {order.business ? (
                    <Link
                      href={`/business/${order.business.slug}`}
                      className="btn btn-ghost w-full text-xs"
                    >
                      View {order.business.name}
                    </Link>
                  ) : null}
                </div>
                <p className="mt-4 inline-flex items-center gap-1.5 text-[0.58rem] text-[var(--nova-faint)]">
                  <BadgeCheck className="h-3 w-3 text-[var(--nova-lime)]" />
                  A receipt is recorded in your payment history.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <span className="eyebrow">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--nova-lime)]" />
                    Payment method
                  </span>
                  <h2 className="mt-2 font-display text-lg font-semibold text-[var(--nova-text)]">
                    Choose how to pay
                  </h2>
                  <p className="mt-1 text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
                    Mobile money is the fastest route for Cameroon. Card payments settle through GIMAC.
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {METHODS.map((entry) => {
                    const active = method === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setMethod(entry.id)}
                        aria-pressed={active}
                        className={`rounded-xl border p-2.5 text-center transition-all ${
                          active
                            ? 'border-[var(--nova-cyan)]/55 bg-[var(--nova-cyan)]/10'
                            : 'border-[var(--nova-line)] bg-[var(--nova-panel-2)] hover:border-[var(--nova-line-strong)]'
                        }`}
                      >
                        <entry.icon
                          className="mx-auto h-4 w-4"
                          style={{ color: active ? entry.accent : 'var(--nova-faint)' }}
                        />
                        <span className="mt-1.5 block text-[0.62rem] font-bold text-[var(--nova-text)]">
                          {entry.label}
                        </span>
                        <span className="block text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-[var(--nova-faint)]">
                          {entry.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={pay} noValidate className="mt-4 flex flex-1 flex-col">
                  {formError ? (
                    <div
                      role="alert"
                      className="mb-3 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-2.5 text-[0.7rem] text-[var(--nova-rose)]"
                    >
                      {formError}
                    </div>
                  ) : null}

                  {method === 'CARD' ? (
                    <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                      <p className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[var(--nova-text)]">
                        <CreditCard className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
                        Card details are entered on the provider page
                      </p>
                      <p className="mt-1 text-[0.64rem] leading-relaxed text-[var(--nova-faint)]">
                        You are redirected to the PCI-compliant provider. ERNEXIA never sees or stores
                        your card number.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="checkout-phone" className="field-label">
                        {method === 'MTN_MOMO' ? 'MTN MoMo number' : 'Orange Money number'}
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                        <input
                          id="checkout-phone"
                          type="tel"
                          inputMode="tel"
                          value={phoneNumber}
                          onChange={(event) => {
                            setPhoneNumber(event.target.value);
                            setPhoneError('');
                          }}
                          className={fieldClass(Boolean(phoneError), 'pl-9')}
                          aria-invalid={Boolean(phoneError) || undefined}
                          placeholder="+237 6 50 00 00 00"
                          autoComplete="tel"
                          required
                        />
                      </div>
                      <FieldMessage>{phoneError}</FieldMessage>
                      <p className="mt-1.5 inline-flex items-start gap-1.5 text-[0.62rem] leading-relaxed text-[var(--nova-faint)]">
                        <MessageCircle className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-solar)]" />
                        The provider sends a USSD authorisation prompt to this number. Approve it to
                        complete the payment.
                      </p>
                    </div>
                  )}

                  {order.sandboxEnabled ? (
                    <div className="mt-3 rounded-xl border border-[var(--nova-solar)]/30 bg-[var(--nova-solar)]/8 p-3">
                      <p className="inline-flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-solar)]">
                        <AlertTriangle className="h-3 w-3" />
                        Sandbox provider
                      </p>
                      <p className="mt-1 text-[0.64rem] leading-relaxed text-[var(--nova-muted)]">
                        This environment simulates the provider. Confirming here emits a real
                        HMAC-signed webhook through the production verification pipeline — it is not a
                        fake success bypass.
                      </p>
                    </div>
                  ) : !order.providerConfigured ? (
                    <div className="mt-3 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/8 p-3">
                      <p className="inline-flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-rose)]">
                        <AlertTriangle className="h-3 w-3" />
                        {order.providerLabel ?? 'Payment provider'} not configured
                      </p>
                      <p className="mt-1 text-[0.64rem] leading-relaxed text-[var(--nova-muted)]">
                        Live payment credentials are missing on this deployment, so this order cannot
                        be charged yet. Nothing has been deducted. Contact{' '}
                        <Link href="/contact" className="font-semibold text-[var(--nova-cyan)]">
                          support
                        </Link>{' '}
                        to complete the upgrade manually.
                      </p>
                      {order.providerMissing?.length ? (
                        <p className="mt-1.5 font-mono text-[0.56rem] text-[var(--nova-faint)]">
                          Missing: {order.providerMissing.join(', ')}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={processing || polling || (!order.sandboxEnabled && !order.providerConfigured)}
                    className="btn btn-signal mt-4 w-full text-sm disabled:opacity-50"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Contacting provider…
                      </>
                    ) : polling ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Confirming with provider…
                      </>
                    ) : (
                      <>
                        <LockKeyhole className="h-4 w-4" />
                        Pay {formatXAF(order.amount)}
                      </>
                    )}
                  </button>

                  <div className="mt-3 flex items-center justify-between gap-2 text-[0.58rem] text-[var(--nova-faint)]">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-[var(--nova-lime)]" />
                      Signed webhook verification
                    </span>
                    <Link href="/dashboard" className="font-semibold hover:text-[var(--nova-cyan)]">
                      Cancel order
                    </Link>
                  </div>
                </form>

                <div className="mt-auto border-t border-[var(--nova-line)] pt-3">
                  <p className="text-[0.54rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                    Need help?
                  </p>
                  <p className="mt-1 text-[0.64rem] leading-relaxed text-[var(--nova-faint)]">
                    Quote order <span className="font-mono">{order.orderId.slice(0, 18)}…</span> to{' '}
                    <Link href="/contact" className="font-semibold text-[var(--nova-cyan)]">
                      support
                    </Link>
                    . Never share your password or PIN with anyone, including ERNEXIA staff.
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
