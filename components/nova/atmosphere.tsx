/**
 * Server-rendered atmospheric layers: aurora light fields, a technical grid and
 * floating orbit rings. Purely decorative, safe for reduced-motion users.
 */
export function Atmosphere({
  variant = 'hero',
  grid = true,
}: {
  variant?: 'hero' | 'section' | 'auth' | 'dashboard';
  grid?: boolean;
}) {
  const positions =
    variant === 'auth'
      ? {
          a: '-top-40 -left-32 h-[30rem] w-[30rem]',
          b: '-bottom-40 -right-24 h-[28rem] w-[28rem]',
          c: 'top-1/3 right-1/3 h-64 w-64',
        }
      : variant === 'dashboard'
        ? {
            a: '-top-48 left-1/4 h-[26rem] w-[26rem]',
            b: 'bottom-0 right-0 h-[22rem] w-[22rem]',
            c: 'top-1/2 left-0 h-72 w-72',
          }
        : {
            a: '-top-52 left-[6%] h-[34rem] w-[34rem]',
            b: 'top-10 right-[-8%] h-[30rem] w-[30rem]',
            c: 'bottom-[-14rem] left-1/3 h-[26rem] w-[26rem]',
          };

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className={`aurora aurora-blue opacity-70 ${positions.a}`} />
      <div className={`aurora aurora-plasma opacity-60 ${positions.b}`} style={{ animationDelay: '-6s' }} />
      <div className={`aurora aurora-solar opacity-40 ${positions.c}`} style={{ animationDelay: '-12s' }} />
      {grid ? <div className="data-grid absolute inset-0 opacity-60" /> : null}
      {variant === 'hero' ? (
        <>
          <div className="absolute left-1/2 top-[16%] hidden h-[46rem] w-[46rem] -translate-x-1/2 animate-spin-slow rounded-full border border-[var(--nova-line)] lg:block" />
          <div className="absolute left-1/2 top-[24%] hidden h-[34rem] w-[34rem] -translate-x-1/2 animate-spin-slow rounded-full border border-dashed border-[var(--nova-line)] lg:block" style={{ animationDirection: 'reverse' }} />
        </>
      ) : null}
    </div>
  );
}
