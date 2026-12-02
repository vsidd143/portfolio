import { HeroSection } from '@/components/sections/HeroSection';
import { AboutEducationSection } from '@/components/sections/AboutEducationSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { HomeCtaSection } from '@/components/sections/HomeCtaSection';

export default function HomePage() {
  return (
    <main>
      {/* 01. Hero — Rounded 3D Studio Viewport */}
      <HeroSection />

      {/* 02 & 03. About Me & Portrait */}
      <AboutEducationSection />

      {/* 05. Selected Projects */}
      <ProjectsSection compactHome />

      {/* 06. Closing CTA — Staggered Fade Reveal */}
      <HomeCtaSection />
    </main>
  );
}
