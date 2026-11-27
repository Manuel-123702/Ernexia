import { categoryMeta } from '@/lib/constants/categories';

const PALETTES = [
  ['#3FE0FF', '#2A6DFF'],
  ['#FFB347', '#FF5F8F'],
  ['#B06BFF', '#2A6DFF'],
  ['#B6FF5C', '#34E0A1'],
  ['#FF9A1F', '#B06BFF'],
  ['#34E0A1', '#3FE0FF'],
  ['#FF5F8F', '#B06BFF'],
  ['#2A6DFF', '#3FE0FF'],
];

function initials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9À-ÿ\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'EX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function hash(value: string): number {
  let result = 0;
  for (let i = 0; i < value.length; i++) {
    result = (result * 31 + value.charCodeAt(i)) >>> 0;
  }
  return result;
}

/**
 * Deterministic monogram for businesses without a logo. Uses the business name
 * and category accent to generate a distinct, repeatable identity mark.
 */
export function Monogram({
  name,
  categorySlug,
  size = 'md',
  className = '',
}: {
  name: string;
  categorySlug?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [from, to] = PALETTES[hash(name) % PALETTES.length];
  const accent = categorySlug ? categoryMeta(categorySlug).accent : '';
  const sizes: Record<string, string> = {
    xs: 'h-8 w-8 text-[0.6rem] rounded-lg',
    sm: 'h-10 w-10 text-xs rounded-xl',
    md: 'h-14 w-14 text-base rounded-2xl',
    lg: 'h-20 w-20 text-xl rounded-3xl',
    xl: 'h-28 w-28 text-3xl rounded-[1.8rem]',
  };

  return (
    <div
      aria-hidden
      data-accent={accent}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden font-display font-bold text-white shadow-lg ring-1 ring-white/20 ${sizes[size]} ${className}`}
      style={{ background: `linear-gradient(140deg, ${from}, ${to})` }}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_60%)]" />
      <span className="absolute -bottom-4 -right-3 h-10 w-10 rounded-full bg-white/15 blur-md" />
      <span className="relative tracking-tight drop-shadow-sm">{initials(name)}</span>
    </div>
  );
}
