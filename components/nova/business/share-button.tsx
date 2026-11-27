'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* User dismissed the share sheet — nothing to report. */
    }
  }

  return (
    <button type="button" onClick={share} className="btn btn-ghost text-xs" aria-label="Share this profile">
      {copied ? <Check className="h-3.5 w-3.5 text-[var(--nova-lime)]" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? 'Link copied' : 'Share'}
    </button>
  );
}
