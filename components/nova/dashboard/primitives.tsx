'use client';

import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { SignalPoint } from '@/components/nova/dashboard/types';

/* ─────────────────────────────────────────────────────────────────────────────
   Radial usage gauge
   ───────────────────────────────────────────────────────────────────────────── */

export function RadialGauge({
  value,
  max,
  label,
  detail,
  color = 'var(--nova-cyan)',
}: {
  value: number;
  max: number;
  label: string;
  detail?: string;
  color?: string;
}) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, value / safeMax);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * ratio;

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-[84px] w-[84px] shrink-0">
        <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden>
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke="var(--nova-line)"
            strokeWidth="7"
          />
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`}
            style={{ transition: 'stroke-dasharray 700ms cubic-bezier(0.22,1,0.36,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-lg font-semibold leading-none text-[var(--nova-text)]">
            {value}
          </span>
          <span className="mt-0.5 text-[0.55rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
            / {max}
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">{label}</p>
        <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--nova-muted)]">
          {detail ?? `${Math.max(0, max - value)} remaining on this plan`}
        </p>
        {ratio >= 1 ? (
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[var(--nova-rose)]/12 px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-rose)]">
            Limit reached
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Stat tile
   ───────────────────────────────────────────────────────────────────────────── */

export function StatTile({
  icon,
  label,
  value,
  helper,
  accent = 'var(--nova-cyan)',
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  helper?: string;
  accent?: string;
  trend?: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4 transition-colors hover:border-[var(--nova-line-strong)]">
      <div
        className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-40"
        style={{ background: accent }}
      />
      <div className="flex items-start justify-between gap-2">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-[var(--nova-line)]"
          style={{ color: accent, background: 'color-mix(in srgb, var(--nova-ink) 55%, transparent)' }}
        >
          {icon}
        </span>
        {trend ? (
          <span className="rounded-full bg-[var(--nova-panel)] px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]">
            {trend}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-2xl font-semibold leading-none text-[var(--nova-text)]">
        {value}
      </p>
      <p className="mt-1 text-[0.76rem] font-semibold text-[var(--nova-text-soft)]">{label}</p>
      {helper ? <p className="mt-0.5 text-[0.64rem] text-[var(--nova-faint)]">{helper}</p> : null}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Signal trend chart (pure SVG, no chart library)
   ───────────────────────────────────────────────────────────────────────────── */

export function SignalTrend({
  series,
  height = 210,
  showPhone = true,
}: {
  series: SignalPoint[];
  height?: number;
  showPhone?: boolean;
}) {
  const gradientId = useId().replace(/[:]/g, '');
  const width = 660;
  const padX = 8;
  const padY = 16;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const keys = showPhone
    ? ([
        { key: 'views', color: '#3FE0FF', label: 'Profile views' },
        { key: 'whatsapp', color: '#B6FF5C', label: 'WhatsApp' },
        { key: 'phone', color: '#FF9A1F', label: 'Calls' },
      ] as const)
    : ([
        { key: 'views', color: '#3FE0FF', label: 'Profile views' },
        { key: 'whatsapp', color: '#B6FF5C', label: 'WhatsApp' },
      ] as const);

  const allValues = series.flatMap((point) => keys.map((key) => point[key.key]));
  const max = Math.max(4, ...allValues);

  const points = (key: (typeof keys)[number]['key']) =>
    series.map((point, index) => {
      const x = padX + (chartW * index) / Math.max(1, series.length - 1);
      const y = padY + chartH - (chartH * point[key]) / max;
      return [x, y] as const;
    });

  const line = (key: (typeof keys)[number]['key']) =>
    points(key)
      .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');

  const area = (key: (typeof keys)[number]['key']) => {
    const pts = points(key);
    if (pts.length === 0) return '';
    return `${line(key)} L${pts[pts.length - 1][0].toFixed(1)},${(padY + chartH).toFixed(
      1,
    )} L${pts[0][0].toFixed(1)},${(padY + chartH).toFixed(1)} Z`;
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {keys.map((key) => (
          <span
            key={key.key}
            className="inline-flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[var(--nova-faint)]"
          >
            <span className="h-1.5 w-4 rounded-full" style={{ background: key.color }} />
            {key.label}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Fourteen-day engagement signal"
      >
        <defs>
          <linearGradient id={`fill-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3FE0FF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#3FE0FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={padY + chartH * ratio}
            y2={padY + chartH * ratio}
            stroke="var(--nova-line)"
            strokeWidth="1"
          />
        ))}

        <path d={area('views')} fill={`url(#fill-${gradientId})`} />
        {keys.map((key) => (
          <g key={key.key}>
            <path
              d={line(key.key)}
              fill="none"
              stroke={key.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {points(key.key).map(([x, y], index) => (
              <circle key={index} cx={x} cy={y} r="2.4" fill={key.color} opacity="0.9">
                <title>
                  {series[index].date} · {key.label}: {series[index][key.key]}
                </title>
              </circle>
            ))}
          </g>
        ))}
      </svg>

      <div className="mt-1 flex justify-between text-[0.56rem] font-semibold uppercase tracking-[0.08em] text-[var(--nova-faint)]">
        <span>{series[0]?.date?.slice(5)}</span>
        <span>{series[Math.floor(series.length / 2)]?.date?.slice(5)}</span>
        <span>{series[series.length - 1]?.date?.slice(5)}</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Modal
   ───────────────────────────────────────────────────────────────────────────── */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-2xl' };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto p-4 py-10 sm:items-center"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[rgba(2,4,12,0.72)] backdrop-blur-sm"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${widths[size]} animate-rise rounded-2xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-solid)] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--nova-line)] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--nova-text)]">{title}</h2>
            {description ? (
              <p className="mt-1 text-[0.74rem] leading-relaxed text-[var(--nova-muted)]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nova-line)] text-[var(--nova-muted)] transition-colors hover:border-[var(--nova-rose)] hover:text-[var(--nova-rose)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto p-5">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--nova-line)] p-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Confirm dialog
   ───────────────────────────────────────────────────────────────────────────── */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-ghost text-xs" disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn text-xs"
            style={{
              background: 'linear-gradient(110deg,#ff6f91,#ff3d6e)',
              color: '#2a000c',
            }}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nova-rose)]/12 text-[var(--nova-rose)]">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <p className="text-[0.82rem] leading-relaxed text-[var(--nova-muted)]">{message}</p>
      </div>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Status pill
   ───────────────────────────────────────────────────────────────────────────── */

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: 'border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/10 text-[var(--nova-lime)]',
  PUBLISHED: 'border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/10 text-[var(--nova-lime)]',
  APPROVED: 'border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/10 text-[var(--nova-lime)]',
  DRAFT: 'border-[var(--nova-line-strong)] bg-[var(--nova-panel)] text-[var(--nova-muted)]',
  ARCHIVED: 'border-[var(--nova-line-strong)] bg-[var(--nova-panel)] text-[var(--nova-faint)]',
  PENDING_REVIEW: 'border-[var(--nova-solar)]/35 bg-[var(--nova-solar)]/10 text-[var(--nova-solar)]',
  PENDING: 'border-[var(--nova-solar)]/35 bg-[var(--nova-solar)]/10 text-[var(--nova-solar)]',
  SUSPENDED: 'border-[var(--nova-rose)]/35 bg-[var(--nova-rose)]/10 text-[var(--nova-rose)]',
  REJECTED: 'border-[var(--nova-rose)]/35 bg-[var(--nova-rose)]/10 text-[var(--nova-rose)]',
  PAID: 'border-[var(--nova-lime)]/35 bg-[var(--nova-lime)]/10 text-[var(--nova-lime)]',
  AWAITING_PAYMENT: 'border-[var(--nova-solar)]/35 bg-[var(--nova-solar)]/10 text-[var(--nova-solar)]',
  FAILED: 'border-[var(--nova-rose)]/35 bg-[var(--nova-rose)]/10 text-[var(--nova-rose)]',
};

export function StatusPill({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] ${style}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Empty state
   ───────────────────────────────────────────────────────────────────────────── */

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nova-blue)]/12 text-[var(--nova-cyan)]">
        {icon}
      </span>
      <p className="mt-3 font-display text-base font-semibold text-[var(--nova-text)]">{title}</p>
      <p className="mt-1 max-w-sm text-[0.78rem] leading-relaxed text-[var(--nova-muted)]">
        {message}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
