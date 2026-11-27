'use client';

import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { isSaved, subscribeSaved, toggleSaved } from '@/lib/saved-client';

interface SaveButtonProps {
  slug: string;
  name: string;
  city: string;
  region?: string;
  sector?: string;
  variant?: 'icon' | 'button';
  className?: string;
}

export function SaveButton({
  slug,
  name,
  city,
  region,
  sector,
  variant = 'icon',
  className = '',
}: SaveButtonProps) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isSaved(slug));
    sync();
    setReady(true);
    return subscribeSaved(sync);
  }, [slug]);

  function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = toggleSaved({ slug, name, city, region, sector });
    setSaved(nowSaved);
    toast.success(nowSaved ? 'Saved to your shortlist' : 'Removed from your shortlist');
  }

  const label = saved ? `Remove ${name} from your shortlist` : `Save ${name} to your shortlist`;

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={label}
        title={label}
        className={`btn btn-ghost text-xs ${className}`}
      >
        <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current text-[var(--nova-solar)]' : ''}`} />
        {saved ? 'Saved' : 'Save'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
        saved
          ? 'border-[var(--nova-solar)]/50 bg-[var(--nova-solar)]/15 text-[var(--nova-solar)]'
          : 'border-[var(--nova-line-strong)] bg-[var(--nova-panel)] text-[var(--nova-faint)] hover:text-[var(--nova-solar)]'
      } ${ready ? '' : 'opacity-60'} ${className}`}
    >
      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
    </button>
  );
}
