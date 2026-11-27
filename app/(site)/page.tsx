import type { Metadata } from 'next';
import { Hero } from '@/components/nova/home/hero';
import { SignalDeck } from '@/components/nova/home/signal-deck';
import { ActivityShowcase } from '@/components/nova/home/activity-showcase';
import { IndustrySpotlight } from '@/components/nova/home/industry-spotlight';
import { RegionRadar } from '@/components/nova/home/region-radar';
import { Testimonials } from '@/components/nova/home/testimonials';
import { SignalFlow } from '@/components/nova/home/signal-flow';
import { PlanPreview } from '@/components/nova/home/plan-preview';
import { FinalCta } from '@/components/nova/home/final-cta';
import {
  categorySummary,
  getPlatformPulse,
  getPublicDirectory,
  regionSummary,
} from '@/lib/data/public';
import { getPublicPlans } from '@/lib/data/plans';
import { CAMEROON_REGIONS } from '@/lib/cameroon-geography';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ERNEXIA — Cameroon’s business universe in one signal',
  description:
    'Discover businesses, products and services across all ten regions of Cameroon. Connect directly on WhatsApp. List up to 3 businesses free.',
};

export default async function HomePage() {
  const [directory, plans] = await Promise.all([getPublicDirectory(), getPublicPlans()]);
  const pulse = await getPlatformPulse(directory);

  const categories = categorySummary(directory.businesses);
  const regions = regionSummary(directory.businesses);
  const regionsWithSignal = regions.filter((region) => region.count > 0);
  const editorial = directory.source === 'editorial';

  // IndustrySpotlight is a client component, so only the handful of rows it
  // actually renders may cross the server/client boundary. Sending the whole
  // 600-company directory would add ~1.2MB of RSC payload to every home view.
  const spotlightBusinesses = categories
    .filter((category) => category.count > 0)
    .slice(0, 6)
    .flatMap((category) =>
      directory.businesses
        .filter((business) => business.categorySlug === category.slug)
        .slice(0, 6),
    );

  return (
    <>
      <Hero
        businesses={directory.businesses}
        categories={categories}
        regions={[...CAMEROON_REGIONS]}
        pulse={{
          businesses: pulse.businesses,
          offerings: pulse.offerings,
          regions: pulse.regions,
          cities: pulse.cities,
          editorial: pulse.editorial,
        }}
      />
      <SignalDeck pulse={pulse} />
      <ActivityShowcase
        categories={categories}
        businesses={directory.businesses}
        editorial={editorial}
      />
      <IndustrySpotlight categories={categories} businesses={spotlightBusinesses} />
      <RegionRadar regions={regionsWithSignal} editorial={editorial} />
      <Testimonials />
      <SignalFlow />
      <PlanPreview plans={plans} />
      <FinalCta />
    </>
  );
}
