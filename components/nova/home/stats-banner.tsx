import { AnimatedCounter } from '@/components/nova/animated-counter';
import { Reveal } from '@/components/nova/reveal';

const STATS = [
  { value: 600, label: 'Businesses indexed', suffix: '+' },
  { value: 10, label: 'Regions covered', suffix: '' },
  { value: 30, label: 'Business activities', suffix: '' },
  { value: 1200, label: 'Products & services', suffix: '+' },
];

export function StatsBanner() {
  return (
    <Reveal>
      <div className="border-y border-[var(--nova-line)] bg-[var(--nova-panel-2)] py-10">
        <div className="nova-container grid grid-cols-2 gap-6 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-4xl font-semibold text-[var(--nova-text)] sm:text-5xl">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-sm text-[var(--nova-muted)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
