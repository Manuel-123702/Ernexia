import { SiteHeader } from '@/components/nova/site-header';
import { SiteFooter } from '@/components/nova/site-footer';
import { MobileDock } from '@/components/nova/mobile-dock';
import { CommandPalette } from '@/components/nova/command-palette';
import { PwaRegister } from '@/components/nova/pwa-register';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <SiteHeader />
      <main id="main" className="pb-24 pt-24 md:pb-0 md:pt-28">
        {children}
      </main>
      <SiteFooter />
      <MobileDock />
      <CommandPalette />
      <PwaRegister />
    </div>
  );
}
