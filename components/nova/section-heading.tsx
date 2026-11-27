import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  action?: { label: string; href: string };
  align?: 'left' | 'center';
}) {
  return (
    <div
      className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${
        align === 'center' ? 'text-center sm:flex-col sm:items-center' : ''
      }`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
          {eyebrow}
        </span>
        <h2 className="mt-3 text-3xl font-semibold leading-[1.05] text-[var(--nova-text)] sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-sm leading-relaxed text-[var(--nova-muted)] sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--nova-text)] transition-colors hover:text-[var(--nova-cyan)]"
        >
          {action.label}
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nova-line-strong)] transition-transform group-hover:translate-x-1">
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      ) : null}
    </div>
  );
}
