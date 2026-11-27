/** Infinite marquee rail. Duplicates content for a seamless loop. */
export function Marquee({
  items,
  reverse = false,
  className = '',
}: {
  items: string[];
  reverse?: boolean;
  className?: string;
}) {
  const row = [...items, ...items];
  return (
    <div className={`mask-fade-x overflow-hidden ${className}`}>
      <div
        className="flex w-max animate-marquee items-center gap-8"
        style={{ animationDirection: reverse ? 'reverse' : 'normal' }}
      >
        {row.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-8 whitespace-nowrap font-display text-xs font-semibold uppercase tracking-[0.25em] text-[var(--nova-muted)]"
          >
            {item}
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--nova-solar)]" />
          </span>
        ))}
      </div>
    </div>
  );
}
