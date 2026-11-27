'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { focusFirstInvalid } from '@/lib/form-utils';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearField(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = t('login.emailRequired');
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = t('login.emailInvalid');
    if (!password) next.password = t('login.passwordRequired');
    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      focusFirstInvalid(Object.keys(next).map((key) => `login-${key}`));
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message ?? t('login.error'));
        setLoading(false);
        return;
      }
      const role = data?.user?.role;
      router.push(role === 'ADMIN' ? '/admin' : '/dashboard');
      router.refresh();
    } catch {
      setError(t('login.network'));
      setLoading(false);
    }
  }

  return (
    <div>
      <span className="eyebrow">
        <KeyRound className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
        {t('login.eyebrow')}
      </span>
      <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)]">
        {t('login.titleA')} <span className="text-aurora">{t('login.titleB')}</span>
      </h1>
      <p className="mt-2 text-sm text-[var(--nova-muted)]">
        {t('login.subtitle')}
      </p>

      <div className="panel mt-6 p-5 sm:p-6">
        {error ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.78rem] text-[var(--nova-rose)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="field-label">
              {t('login.email')}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearField('email');
                }}
                placeholder="you@example.com"
                className={fieldClass(Boolean(fieldErrors.email), 'pl-9')}
                aria-invalid={Boolean(fieldErrors.email) || undefined}
              />
            </div>
            <FieldMessage>{fieldErrors.email}</FieldMessage>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="field-label">
                {t('login.password')}
              </label>
              <Link
                href="/forgot-password"
                className="mb-1 text-[0.68rem] font-semibold text-[var(--nova-cyan)] transition-colors hover:text-[var(--nova-solar)]"
              >
                {t('login.forgot')}
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearField('password');
                }}
                placeholder="••••••••"
                className={fieldClass(Boolean(fieldErrors.password), 'pl-9 pr-10')}
                aria-invalid={Boolean(fieldErrors.password) || undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--nova-faint)] transition-colors hover:text-[var(--nova-text)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldMessage>{fieldErrors.password}</FieldMessage>
          </div>

          <button type="submit" disabled={loading} className="btn btn-solar w-full">
            {loading ? t('login.submitting') : t('login.submit')}
            {!loading ? <ArrowRight className="h-4 w-4" /> : null}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[var(--nova-line)]" />
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
            {t('login.newHere')}
          </span>
          <span className="h-px flex-1 bg-[var(--nova-line)]" />
        </div>

        <Link href="/register" className="btn btn-ghost w-full text-xs">
          <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
          {t('login.createAccount')}
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[0.68rem] text-[var(--nova-faint)]">
        <span>{t('login.adminQuestion')} </span>
        <div className="flex items-center gap-3">
          <Link href="/admin/login" className="font-semibold text-[var(--nova-muted)] hover:text-[var(--nova-cyan)]">
            {t('login.adminConsole')}
          </Link>
          <Link href="/contact" className="font-semibold text-[var(--nova-muted)] hover:text-[var(--nova-cyan)]">
            {t('login.help')}
          </Link>
        </div>
      </div>
    </div>
  );
}
