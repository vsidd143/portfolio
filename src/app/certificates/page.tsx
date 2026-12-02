import type { Metadata } from 'next';
import { CertificationsSection } from '@/components/certifications/CertificationsSection';

export const metadata: Metadata = {
  title: 'Certifications & Credentials — Siddharth Vishwakarma',
  description:
    'Verified certifications, coursework, and technical credentials of Siddharth Vishwakarma.',
};

export default function CertificatesPage() {
  return (
    <main>
      <CertificationsSection isStandalonePage />
    </main>
  );
}
