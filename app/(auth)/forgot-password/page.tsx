'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { focusFirstInvalid } from '@/lib/form-utils';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface RecoveryQuestion {
  slot: number;
  questionId: number;
  text: string;
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [questions, setQuestions] = useState<RecoveryQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearField(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function findAccount(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setFieldErrors({ email: 'Enter the email on your account.' });
      focusFirstInvalid(['recovery-email']);
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      focusFirstInvalid(['recovery-email']);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const response = await fetch('/api/auth/recovery/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message ?? 'No account found with that email.');
        setLoading(false);
        return;
      }
      const list: RecoveryQuestion[] = Array.isArray(data.questions) ? data.questions : [];
      if (list.length === 0) {
        setError('This account has no recovery questions configured. Contact support.');
        setLoading(false);
        return;
      }
      setQuestions(list);
      setAnswers(Object.fromEntries(list.map((question) => [question.slot, ''])));
      setStep(2);
    } catch {
      setError('Lookup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function verifyAnswers(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const missing: Record<string, string> = {};
    for (const question of questions) {
      if (!(answers[question.slot] ?? '').trim()) {
        missing[`answer-${question.slot}`] = 'Answer this question.';
      }
    }
    if (Object.keys(missing).length > 0) {
      setFieldErrors(missing);
      focusFirstInvalid(Object.keys(missing));
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const response = await fetch('/api/auth/recovery/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, answers }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message ?? 'Verification failed.');
        setLoading(false);
        return;
      }
      setToken(data.recoveryToken);
      setStep(3);
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const next: Record<string, string> = {};
    if (password.length < 8) next['new-password'] = 'Use at least 8 characters.';
    if (password !== confirm) next['confirm-password'] = 'Passwords do not match.';
    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      focusFirstInvalid(['new-password', 'confirm-password']);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const response = await fetch('/api/auth/recovery/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, recoveryToken: token, newPassword: password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message ?? 'Could not reset the password.');
        setLoading(false);
        return;
      }
      setSuccess('Password updated. Redirecting to sign in…');
      window.setTimeout(() => router.push('/login'), 1600);
    } catch {
      setError('Could not reset the password. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div>
      <span className="eyebrow">
        <KeyRound className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
        Account recovery
      </span>
      <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)]">
        {step === 1 ? 'Recover your access.' : step === 2 ? 'Prove it is you.' : 'Set a new password.'}
      </h1>
      <p className="mt-2 text-sm text-[var(--nova-muted)]">
        {step === 1
          ? 'Enter the email on your seller account. We will show the recovery questions you chose.'
          : step === 2
            ? 'Answer all three security questions exactly as you registered them.'
            : 'Your new password will revoke every existing session on this account.'}
      </p>

      <div className="mt-5 flex items-center gap-2">
        {[1, 2, 3].map((index) => (
          <div key={index} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.6rem] font-bold ${
                step > index
                  ? 'bg-[var(--nova-lime)] text-[#05230f]'
                  : step === index
                    ? 'bg-[var(--nova-cyan)] text-[#03121a]'
                    : 'bg-[var(--nova-panel-2)] text-[var(--nova-faint)] ring-1 ring-[var(--nova-line)]'
              }`}
            >
              {step > index ? <CheckCircle2 className="h-3.5 w-3.5" /> : index}
            </span>
            {index < 3 ? (
              <span className={`h-px flex-1 ${step > index ? 'bg-[var(--nova-lime)]/50' : 'bg-[var(--nova-line)]'}`} />
            ) : null}
          </div>
        ))}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.76rem] text-[var(--nova-rose)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/10 p-3 text-[0.76rem] text-[var(--nova-lime)]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      ) : null}

      <div className="panel mt-4 p-5 sm:p-6">
        {step === 1 ? (
          <form onSubmit={findAccount} noValidate className="space-y-4">
            <div>
              <label htmlFor="recovery-email" className="field-label">
                Account email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="recovery-email"
                  type="email"
                  required
                  autoComplete="email"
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
            <button type="submit" disabled={loading} className="btn btn-solar w-full">
              {loading ? 'Looking up…' : 'Find my account'}
              {!loading ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
            <p className="flex items-start gap-2 rounded-lg bg-[var(--nova-panel-2)] p-2.5 text-[0.66rem] leading-snug text-[var(--nova-faint)]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              For privacy, we only reveal the questions after a valid account lookup. We never show
              stored answers.
            </p>
          </form>
        ) : null}

        {step === 2 ? (
          <form onSubmit={verifyAnswers} noValidate className="space-y-4">
            {questions
              .slice()
              .sort((a, b) => a.slot - b.slot)
              .map((question) => (
                <div key={question.slot}>
                  <label htmlFor={`answer-${question.slot}`} className="field-label">
                    {question.text || `Question ${question.slot}`}
                  </label>
                  <input
                    id={`answer-${question.slot}`}
                    value={answers[question.slot] ?? ''}
                    onChange={(event) => {
                      setAnswers((current) => ({ ...current, [question.slot]: event.target.value }));
                      clearField(`answer-${question.slot}`);
                    }}
                    placeholder="Your answer"
                    className={fieldClass(Boolean(fieldErrors[`answer-${question.slot}`]))}
                    aria-invalid={Boolean(fieldErrors[`answer-${question.slot}`]) || undefined}
                    autoComplete="off"
                  />
                  <FieldMessage>{fieldErrors[`answer-${question.slot}`]}</FieldMessage>
                </div>
              ))}

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(1)} className="btn btn-ghost flex-1 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button type="submit" disabled={loading} className="btn btn-solar flex-1 text-xs">
                {loading ? 'Verifying…' : 'Verify answers'}
                {!loading ? <ArrowRight className="h-3.5 w-3.5" /> : null}
              </button>
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <form onSubmit={resetPassword} noValidate className="space-y-4">
            <div>
              <label htmlFor="new-password" className="field-label">
                New password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearField('new-password');
                  }}
                  placeholder="At least 8 characters"
                  className={fieldClass(Boolean(fieldErrors['new-password']), 'pl-9 pr-10')}
                  aria-invalid={Boolean(fieldErrors['new-password']) || undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--nova-faint)] hover:text-[var(--nova-text)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldMessage>{fieldErrors['new-password']}</FieldMessage>
            </div>
            <div>
              <label htmlFor="confirm-password" className="field-label">
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => {
                  setConfirm(event.target.value);
                  clearField('confirm-password');
                }}
                placeholder="Repeat password"
                className={fieldClass(Boolean(fieldErrors['confirm-password']))}
                aria-invalid={Boolean(fieldErrors['confirm-password']) || undefined}
              />
              <FieldMessage>{fieldErrors['confirm-password']}</FieldMessage>
            </div>
            <button type="submit" disabled={loading} className="btn btn-solar w-full">
              {loading ? 'Updating…' : 'Update password'}
              {!loading ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-4 text-center text-[0.7rem] text-[var(--nova-faint)]">
        Remembered it?{' '}
        <Link href="/login" className="font-semibold text-[var(--nova-cyan)]">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
