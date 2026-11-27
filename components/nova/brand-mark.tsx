import Link from 'next/link';

export function BrandMark({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';

  return (
    <Link
      href="/"
      aria-label="ERNEXIA Home"
      className={`inline-block transition-transform hover:scale-105 ${className}`}
    >
      <img
        src="/logo.png"
        alt="ERNEXIA"
        className={`${heightClass} w-auto object-contain`}
      />
    </Link>
  );
}
