import Link from 'next/link';
import { ArrowRight, Building2, MessageCircle, Sparkles } from 'lucide-react';
import { ADMIN_CONTACT } from '@/lib/auth/admin-auth';
import { Reveal } from '@/components/nova/reveal';

export function FinalCta() {
  return (
    <section className="relative py-16 sm:py-24" aria-labelledby="cta-heading">
      <div className="nova-container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.8rem] border border-[var(--nova-line-strong)] bg-[var(--nova-ink)]">
            <div className="pointer-events-none absolute inset-0">
              <div className="aurora aurora-cyan -left-24 -top-24 h-80 w-80 opacity-50" />
              <div className="aurora aurora-solar -bottom-32 right-0 h-96 w-96 opacity-40" />
            </div>

            <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-14">
              <div>
                <span className="chip chip-cyan">
                  <Sparkles className="h-3 w-3" />
                  The network is open
                </span>
                <h2
                  id="cta-heading"
                  className="mt-4 font-display text-3xl font-semibold leading-[1.02] text-[var(--nova-text)] sm:text-5xl"
                >
                  Put your business on
                  <br />
                  <span className="text-aurora">Cameroon&apos;s map.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--nova-muted)] sm:text-base">
                  Join the sellers building a discoverable, direct-contact economy. Three
                  businesses, five products and five services — free, from any region, with no
                  city activation gate.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href="/register" className="btn btn-solar">
                    Create your free account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={`https://wa.me/${ADMIN_CONTACT.phone1.replace(/\D/g, '')}?text=${encodeURIComponent(
                      'Hello ERNEXIA team, I would like to list my business.',
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" />
                    Talk to the team
                  </a>
                </div>
              </div>

              <div className="grid gap-3">
                {[
                  {
                    icon: Building2,
                    title: '3 businesses',
                    body: 'Manage multiple companies under one seller identity.',
                  },
                  {
                    icon: Sparkles,
                    title: '5 products + 5 services',
                    body: 'Per business, on the free plan, editable at any time.',
                  },
                  {
                    icon: MessageCircle,
                    title: 'Direct WhatsApp',
                    body: 'Buyers reach you immediately. We never take a cut of the conversation.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3.5 backdrop-blur"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--nova-ink)]/80 text-[var(--nova-cyan)] ring-1 ring-[var(--nova-line)]">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[0.8rem] font-bold text-[var(--nova-text)]">{item.title}</p>
                      <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--nova-faint)]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
