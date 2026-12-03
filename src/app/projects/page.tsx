import type { Metadata } from 'next';
import { ProjectsSection } from '@/components/sections/ProjectsSection';

export const metadata: Metadata = {
  title: 'Projects — Stephen Mailabathula',
  description:
    'Selected projects by Stephen Mailabathula — NOIR luxury fashion e-commerce, Aarogya Dental clinic website, and ROOMAI smart interiors platform.',
};

export default function ProjectsPage() {
  return (
    <main style={{ paddingTop: '4.5rem' }}>
      <ProjectsSection />
    </main>
  );
}
