import type { Metadata } from 'next';
import { ServicesHero } from '@/components/services/ServicesHero';
import { ServicesMarquee } from '@/components/services/ServicesMarquee';
import { ServicesExplorer } from '@/components/services/ServicesExplorer';
import { ServicesCta } from '@/components/services/ServicesCta';

export const metadata: Metadata = {
  title: 'Services — Siddharth Vishwakarma',
  description:
    'Website development, e-commerce solutions, UI/UX & 3D web design, AI development, WhatsApp automation, business process automation, and maintenance.',
};

export default function ServicesPage() {
  return (
    <main>
      <ServicesHero />
      <ServicesMarquee />
      <ServicesExplorer />
      <ServicesCta />
    </main>
  );
}
