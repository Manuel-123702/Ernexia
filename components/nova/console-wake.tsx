import Link from 'next/link';
import { ArrowRight, DatabaseZap, RefreshCw, ShieldCheck } from 'lucide-react';
import { Atmosphere } from '@/components/nova/atmosphere';
import { BrandMark } from '@/components/nova/brand-mark';

/**
 * Shown when an authenticated surface cannot reach the database while Neon
 * wakes its compute. Renders a clear, honest screen with a retry instead of a
 * raw 500. Everything here is static, so it works while the database is down.
 */
export function ConsoleWake({
  area,
  retryHref,
}: {
  area: string;
  retryHref: string;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <Atmosphere variant="auth" />

      <div className="relative w-full max-w-lg">
        <div className="mb-6 flex justify-center">
          <BrandMark />
        </div>

        <div className="panel p-7 text-center sm:p-9">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--nova-cyan)]/12 text-[var(--nova-cyan)]">
            <DatabaseZap className="h-7 w-7" />
          </span>

          <p className="mt-5 text-[0.62rem] font-bold uppercase tracking-[0.24em] text-[var(--nova-faint)]">
            {area}
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)]">
            Secure console is waking
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--nova-muted)]">
            The account database is starting a connection. Your session is untouched — retry in
            a few seconds and the console will open normally.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href={retryHref} className="btn btn-signal text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Retry console
            </Link>
            <Link href="/" className="btn btn-ghost text-xs">
              Back to ERNEXIA
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3 text-left">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-lime)]" />
            <p className="text-[0.7rem] leading-relaxed text-[var(--nova-muted)]">
              The public directory stays online during database maintenance. Only signed-in
              consoles pause.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
