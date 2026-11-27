import { Quote, Star } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/nova/reveal';
import { USER_AVATARS } from '@/lib/constants/imagery';

const TESTIMONIALS = [
  {
    name: 'Maricel Ngo Biyong',
    role: 'Electronics retailer, Yaoundé',
    text: 'Within two weeks of listing my shop on ERNEXIA, three new customers found me through the directory. The WhatsApp link makes it so direct — no middleman.',
    stars: 5,
    avatarIndex: 0,
  },
  {
    name: 'Alain Kamga Fotso',
    role: 'Auto parts dealer, Bafoussam',
    text: 'I sell Toyota spare parts and had no online presence. ERNEXIA gave me a professional profile with my product catalogue. It is free and it works.',
    stars: 5,
    avatarIndex: 1,
  },
  {
    name: 'Fatima Aliou Hamidou',
    role: 'Fashion designer, Garoua',
    text: 'Customers from Douala and Ngaoundéré found my tailoring studio here. ERNEXIA reaches all ten regions — that is what matters for a growing brand.',
    stars: 5,
    avatarIndex: 2,
  },
  {
    name: 'Bertrand Essomba Mvondo',
    role: 'Solar installer, Douala',
    text: 'I listed my business under Solar & Electrical. By the second month, I had enquiries from three cities I had never advertised in. Incredible reach.',
    stars: 5,
    avatarIndex: 3,
  },
  {
    name: 'Pauline Ngono Ateba',
    role: 'Restaurant owner, Kribi',
    text: 'Tourists and local residents alike find my restaurant through ERNEXIA. The profile shows my menu categories and my WhatsApp number. Very professional.',
    stars: 5,
    avatarIndex: 4,
  },
  {
    name: 'Samuel Tchouankwe',
    role: 'IT service provider, Bamenda',
    text: 'Three businesses listed, all free. The dashboard is clean and my analytics show steady growth. I recommended ERNEXIA to every business owner I know.',
    stars: 5,
    avatarIndex: 5,
  },
];

export function Testimonials() {
  return (
    <section className="relative py-16 sm:py-24" aria-labelledby="testimonials-heading">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora aurora-cyan left-[8%] top-16 h-72 w-72 opacity-20" />
        <div className="aurora aurora-plasma right-[5%] bottom-10 h-64 w-64 opacity-15" />
      </div>
      <div className="nova-container">
        <Reveal className="text-center">
          <span className="eyebrow justify-center">
            <Star className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
            Seller stories
          </span>
          <h2
            id="testimonials-heading"
            className="mt-3 font-display text-3xl font-semibold text-[var(--nova-text)] sm:text-5xl"
          >
            Businesses growing <span className="text-aurora">on ERNEXIA.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-[var(--nova-muted)]">
            From Douala electronics shops to Garoua fashion studios — real sellers, real growth.
          </p>
        </Reveal>

        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" delay={0.1}>
          {TESTIMONIALS.map((t) => (
            <StaggerItem key={t.name}>
              <div className="card-shine flex h-full flex-col gap-4 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-5 transition-all hover:border-[var(--nova-line-strong)] hover:bg-[var(--nova-panel)]">
                {/* Stars */}
                <div className="flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, si) => (
                    <Star
                      key={si}
                      className="h-3.5 w-3.5 fill-[var(--nova-solar)] text-[var(--nova-solar)]"
                    />
                  ))}
                </div>
                {/* Quote */}
                <blockquote className="relative flex-1">
                  <Quote className="absolute -left-1 -top-1 h-5 w-5 text-[var(--nova-cyan)]/30" />
                  <p className="pl-5 text-[0.82rem] leading-relaxed text-[var(--nova-text-soft)]">
                    &ldquo;{t.text}&rdquo;
                  </p>
                </blockquote>
                {/* Author */}
                <div className="flex items-center gap-3 border-t border-[var(--nova-line)] pt-4">
                  <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[var(--nova-line-strong)]">
                    <img
                      src={USER_AVATARS[t.avatarIndex % USER_AVATARS.length]}
                      alt={t.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[0.78rem] font-semibold text-[var(--nova-text)]">{t.name}</p>
                    <p className="text-[0.68rem] text-[var(--nova-faint)]">{t.role}</p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
