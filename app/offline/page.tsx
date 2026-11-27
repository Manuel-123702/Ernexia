'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Compass, Home, MessageCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { WhatsAppIcon } from '@/components/nova/social-icons';
import { Atmosphere } from '@/components/nova/atmosphere';

export default function OfflinePage() {
  const [online, setOnline] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setOnline(typeof navigator !== 'undefined' ? navigator.onLine : false);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setChecking(true);
    setTimeout(() => {
      if (navigator.onLine) {
        window.location.href = '/';
      } else {
        setChecking(false);
      }
    }, 1200);
  };

  return (
    <div className="nova-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <Atmosphere />
      <div className="panel relative w-full max-w-lg overflow-hidden p-6 text-center sm:p-8 shadow-2xl border border-[var(--nova-line-strong)]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
          style={{ background: 'linear-gradient(90deg, var(--nova-cyan), var(--nova-plasma), var(--nova-solar))' }}
        />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[var(--nova-solar)]/20 via-[var(--nova-rose)]/15 to-transparent text-[var(--nova-solar)] ring-1 ring-[var(--nova-solar)]/30 animate-pulse">
          {online ? <Wifi className="h-8 w-8 text-[var(--nova-lime)]" /> : <WifiOff className="h-8 w-8" />}
        </div>

        <span className="eyebrow mt-5 justify-center">
          <span className={`h-2 w-2 rounded-full ${online ? 'bg-[var(--nova-lime)]' : 'bg-[var(--nova-solar)]'} animate-ping`} />
          {online ? 'Connection restored' : 'Signal temporarily lost'}
        </span>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--nova-text)] sm:text-3xl">
          {online ? 'You are back online!' : 'You are currently offline'}
        </h1>

        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-[var(--nova-muted)]">
          {online
            ? 'Your device reconnected. Click below to return to the live directory.'
            : 'The ERNEXIA directory needs an active connection to ensure current product availability, prices, and direct WhatsApp links.'}
        </p>

        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleRetry}
            disabled={checking}
            className="btn btn-signal text-xs font-bold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Testing signal...' : 'Retry connection'}
          </button>
          <Link href="/" className="btn btn-ghost text-xs font-semibold">
            <Home className="h-3.5 w-3.5" />
            Go to home
          </Link>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--nova-line)] bg-gradient-to-r from-[var(--nova-panel)] to-[var(--nova-panel-2)] p-3.5 text-left shadow-sm">
          <WhatsAppIcon className="h-6 w-6 shrink-0 mt-0.5" />
          <p className="text-[0.72rem] leading-relaxed text-[var(--nova-text-soft)]">
            <strong className="text-[var(--nova-text)] font-semibold">Direct WhatsApp still accessible:</strong> Any seller you previously contacted on WhatsApp remains directly reachable in your chat history even while the directory syncs.
          </p>
        </div>
      </div>
    </div>
  );
}
