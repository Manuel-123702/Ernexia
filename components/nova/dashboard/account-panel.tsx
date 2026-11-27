'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/format';
import type { SellerData } from '@/components/nova/dashboard/types';

export function AccountPanel({
  data,
  onRefresh,
  onSignOut,
}: {
  data: SellerData;
  onRefresh: () => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const [fullName, setFullName] = useState(data.seller.fullName);
  const [phone, setPhone] = useState(data.seller.phone);
  const [identityBusy, setIdentityBusy] = useState(false);
  const [identityError, setIdentityError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  async function saveIdentity(event: React.FormEvent) {
    event.preventDefault();
    setIdentityError('');
    setIdentityBusy(true);
    try {
      const response = await fetch('/api/seller/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setIdentityError(payload.message ?? 'Could not update your details.');
        return;
      }
      toast.success('Account details updated');
      await onRefresh();
    } catch {
      setIdentityError('Network error. Please try again.');
    } finally {
      setIdentityBusy(false);
    }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError('');
    if (newPassword.length < 8) {
      setPasswordError('Use at least 8 characters for the new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      const response = await fetch('/api/seller/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setPasswordError(payload.message ?? 'Could not change the password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed', {
        description: 'Other sessions were revoked. Sign in again on your other devices.',
      });
    } catch {
      setPasswordError('Network error. Please try again.');
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">
          <UserRound className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
          Account &amp; security
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--nova-text)] sm:text-3xl">
          {data.seller.fullName}
        </h1>
        <p className="mt-1 max-w-xl text-[0.8rem] leading-relaxed text-[var(--nova-muted)]">
          Your account owns every business, listing and payment order below. Keep the contact
          details current — buyers reach you through them.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={saveIdentity} className="panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Identity
            </p>
            <span className="chip chip-lime">
              <BadgeCheck className="h-3 w-3" />
              {data.seller.role === 'ADMIN' ? 'Admin account' : 'Seller account'}
            </span>
          </div>

          {identityError ? (
            <div className="mt-3 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.72rem] text-[var(--nova-rose)]">
              {identityError}
            </div>
          ) : null}

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="account-name" className="field-label">
                Full name
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="account-name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="field pl-9"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="account-phone" className="field-label">
                Phone number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="account-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="field pl-9"
                  placeholder="+237 6 50 00 00 00"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="account-email" className="field-label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="account-email"
                  value={data.seller.email}
                  readOnly
                  disabled
                  className="field cursor-not-allowed pl-9 opacity-70"
                />
              </div>
              <p className="mt-1 text-[0.6rem] text-[var(--nova-faint)]">
                Email changes require identity verification. Contact support to move the account to
                a new address.
              </p>
            </div>
          </div>

          <button type="submit" className="btn btn-signal mt-4 w-full text-xs" disabled={identityBusy}>
            {identityBusy ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Save details
              </>
            )}
          </button>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--nova-line)] pt-3">
            <div>
              <p className="text-[0.54rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                Member since
              </p>
              <p className="mt-0.5 text-[0.72rem] font-semibold text-[var(--nova-text)]">
                {formatDate(data.seller.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-[0.54rem] font-bold uppercase tracking-[0.12em] text-[var(--nova-faint)]">
                Plan
              </p>
              <p className="mt-0.5 text-[0.72rem] font-semibold text-[var(--nova-text)]">
                {data.planName}
              </p>
            </div>
          </div>
        </form>

        <div className="space-y-4">
          <form onSubmit={savePassword} className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
                Password
              </p>
              <span className="chip chip-cyan">
                <KeyRound className="h-3 w-3" />
                Scrypt hashed
              </span>
            </div>

            {passwordError ? (
              <div className="mt-3 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.72rem] text-[var(--nova-rose)]">
                {passwordError}
              </div>
            ) : null}

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="current-password" className="field-label">
                  Current password
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="field"
                  required
                />
              </div>
              <div>
                <label htmlFor="new-password" className="field-label">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="field"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>
              <div>
                <label htmlFor="confirm-password" className="field-label">
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="field"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-solar mt-4 w-full text-xs" disabled={passwordBusy}>
              {passwordBusy ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Updating…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Change password
                </>
              )}
            </button>
            <p className="mt-2 text-[0.6rem] leading-relaxed text-[var(--nova-faint)]">
              Changing your password revokes other active sessions. You will keep this session.
            </p>
          </form>

          <div className="panel p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[var(--nova-faint)]">
              Session
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[0.72rem] text-[var(--nova-muted)]">
              <CalendarClock className="h-3.5 w-3.5 text-[var(--nova-cyan)]" />
              Signed in on this device
            </p>
            <button
              type="button"
              onClick={onSignOut}
              className="btn btn-ghost mt-3 w-full text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
            <div className="mt-3 flex items-start gap-1.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-2.5">
              <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-[var(--nova-solar)]" />
              <p className="text-[0.6rem] leading-relaxed text-[var(--nova-faint)]">
                ERNEXIA staff never ask for your password. If someone does, report it via the{' '}
                <Link href="/contact" className="font-semibold text-[var(--nova-cyan)]">
                  contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] px-4 py-3 text-[0.64rem] text-[var(--nova-faint)]">
        <Link href="/privacy" className="hover:text-[var(--nova-cyan)]">
          Privacy policy
        </Link>
        <Link href="/terms" className="hover:text-[var(--nova-cyan)]">
          Terms of service
        </Link>
        <Link href="/faq" className="hover:text-[var(--nova-cyan)]">
          Seller FAQ
        </Link>
        <span className="ml-auto">
          Account ID <span className="font-mono text-[0.58rem]">{data.seller.id.slice(0, 8)}</span>
        </span>
      </div>
    </div>
  );
}
