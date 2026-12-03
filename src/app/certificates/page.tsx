import type { Metadata } from 'next';
import { CertificationsSection } from '@/components/certifications/CertificationsSection';

export const metadata: Metadata = {
  title: 'Certifications & Credentials — Stephen Mailabathula',
  description:
    'Verified certifications, coursework, and technical credentials of Stephen Mailabathula.',
};

export default function CertificatesPage() {
  return (
    <main>
      <CertificationsSection isStandalonePage />
    </main>
  );
}
