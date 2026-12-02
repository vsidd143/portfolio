export type CertificateCardSize = 'featured' | 'medium' | 'compact';

export interface CertificateEntry {
  id: string;
  size: CertificateCardSize;
  title: string;
  issuer: string;
  date: string;
  description?: string;
  skills?: string[];
  credentialId?: string;
  verificationUrl?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export const CERTIFICATIONS_HEADER = {
  eyebrow: 'MY ACHIEVEMENTS',
  heading: 'CERTIFICATIONS & CREDENTIALS',
  description: 'Continuous learning. Practical skills. Verified achievements.',
} as const;

export const certificatesData: CertificateEntry[] = [
  {
    id: 'viva-cloud-computing',
    size: 'featured',
    title: 'VIVA Industry Ready — Cloud Computing',
    issuer: 'edQuest × VIVA College (Surfboard Ventures)',
    date: 'December 1, 2026',
    description:
      'Completed the Cloud Computing AI-powered, gamified learning program delivered by edQuest in academic collaboration with VIVA College.',
    skills: ['Cloud Architecture', 'Virtualization', 'Deployment Models', 'Cloud Services'],
    credentialId: 'VIVACODERS-PKKFKLGK',
    imageSrc: '/images/certificates/cloud-computing.png',
    imageAlt:
      'VIVA Industry Ready Cloud Computing certificate awarded to Siddharth Vishwakarma by edQuest and VIVA College',
  },
  {
    id: 'viva-artificial-intelligence',
    size: 'medium',
    title: 'VIVA Industry Ready — Artificial Intelligence',
    issuer: 'edQuest × VIVA College (Surfboard Ventures)',
    date: 'December 1, 2026',
    description:
      'Completed the Artificial Intelligence AI-powered, gamified learning program delivered by edQuest in academic collaboration with VIVA College.',
    skills: ['AI Fundamentals', 'Machine Learning', 'Prompt Engineering', 'Applied AI'],
    credentialId: 'VIVACODERS-LPAIGPLM',
    imageSrc: '/images/certificates/artificial-intelligence.png',
    imageAlt:
      'VIVA Industry Ready Artificial Intelligence certificate awarded to Siddharth Vishwakarma by edQuest and VIVA College',
  },
  {
    id: 'viva-cyber-security',
    size: 'medium',
    title: 'VIVA Industry Ready — Cyber & Information Security',
    issuer: 'edQuest × VIVA College (Surfboard Ventures)',
    date: 'December 1, 2026',
    description:
      'Completed the Cyber & Information Security AI-powered, gamified learning program delivered by edQuest in academic collaboration with VIVA College.',
    skills: ['Network Security', 'Threat Awareness', 'Data Protection', 'Cyber Hygiene'],
    credentialId: 'VIVACODERS-JUTZGDXD',
    imageSrc: '/images/certificates/cyber-information-security.png',
    imageAlt:
      'VIVA Industry Ready Cyber & Information Security certificate awarded to Siddharth Vishwakarma by edQuest and VIVA College',
  },
];
