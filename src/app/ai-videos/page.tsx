import type { Metadata } from 'next';
import { AiVideosCarousel } from '@/components/aivideos/AiVideosCarousel';
import { AiVideosCtaSection } from '@/components/aivideos/AiVideosCtaSection';

export const metadata: Metadata = {
  title: 'AI Videos — Siddharth Vishwakarma',
  description:
    'Horizontal center-focused AI video showcase by Siddharth Vishwakarma.',
};

export default function AiVideosPage() {
  return (
    <main>
      <AiVideosCarousel />
      <AiVideosCtaSection />
    </main>
  );
}
