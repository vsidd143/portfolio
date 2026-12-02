import type { Metadata } from 'next';
import { AboutHeroSection } from '@/components/about/AboutHeroSection';
import { AboutStatementSection } from '@/components/about/AboutStatementSection';
import { AboutServicesSection } from '@/components/about/AboutServicesSection';
import { AboutProcessSection } from '@/components/about/AboutProcessSection';
import { AboutWorkflowSection } from '@/components/about/AboutWorkflowSection';
import { AboutContactCtaSection } from '@/components/about/AboutContactCtaSection';

export const metadata: Metadata = {
  title: 'About — Siddharth Vishwakarma',
  description:
    'About Siddharth Vishwakarma — Front-end developer based in Mumbai building interactive web experiences, 3D interfaces, SEO strategy, and AI workflow automation.',
};

export default function AboutPage() {
  return (
    <main>
      <AboutHeroSection />
      <AboutStatementSection />
      <AboutServicesSection />
      <AboutProcessSection />
      <AboutWorkflowSection />
      <AboutContactCtaSection />
    </main>
  );
}
