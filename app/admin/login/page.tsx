'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [denied, setDenied] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setDenied(false);
    setBusy(true);
    try {
      const response = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setDenied(response.status === 403);
        setError(payload.message ?? 'Authentication failed.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="nova-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,rgba(255,63,110,0.28),transparent_66%)] blur-2xl" />
        <div className="absolute bottom-0 left-0 h-[26rem] w-[26rem] -translate-x-1/3 translate-y-1/3 rounded-full bg-[radial-gradient(circle,rgba(63,224,255,0.2),transparent_66%)] blur-2xl" />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-panel-2)] px-3 py-2 text-[0.68rem] font-semibold text-[var(--nova-muted)] backdrop-blur transition-colors hover:text-[var(--nova-cyan)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public site
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 px-2.5 py-2 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-rose)]">
            <ShieldCheck className="h-3 w-3" />
            Restricted
          </span>
        </div>

        <div className="panel relative overflow-hidden p-6 sm:p-7">
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: 'linear-gradient(90deg,#FF3D6E,#B06BFF,#3FE0FF)' }}
          />

          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#FF6F91,#B06BFF_55%,#3FE0FF)]">
              <Terminal className="h-5 w-5 text-[#10031a]" />
            </span>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight text-[var(--nova-text)]">
                Administrator access
              </h1>
              <p className="text-[0.56rem] font-bold uppercase tracking-[0.18em] text-[var(--nova-faint)]">
                ERNEXIA mission control
              </p>
            </div>
          </div>

          <p className="mt-3 text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
            This console is restricted to the single configured platform administrator. The email
            allowlist, account role and password are verified server-side on every request.
          </p>

          {error ? (
            <div
              className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-[0.72rem] ${
                denied
                  ? 'border-[var(--nova-rose)]/35 bg-[var(--nova-rose)]/10 text-[var(--nova-rose)]'
                  : 'border-[var(--nova-solar)]/35 bg-[var(--nova-solar)]/10 text-[var(--nova-solar)]'
              }`}
              role="alert"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={submit} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="admin-email" className="field-label">
                Administrator email
              </label>
              <div className="relative">
                <Fingerprint className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="field pl-9"
                  placeholder="name@domain.com"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="field pl-9 pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-text)]"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-signal w-full text-sm" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying identity…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Enter mission control
                </>
              )}
            </button>
          </form>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
            <LockKeyhole className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-cyan)]" />
            <p className="text-[0.6rem] leading-relaxed text-[var(--nova-faint)]">
              Failed and forbidden attempts are logged with the attempted email. Sessions are signed,
              HTTP-only and revocable. There is no public administrator sign-up.
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-[0.62rem] text-white/40 dark:text-[var(--nova-faint)]">
          Seller?{' '}
          <Link href="/login" className="font-semibold text-[var(--nova-cyan)]">
            Use the seller sign-in
          </Link>
        </p>
      </div>
    </div>
  );
}
