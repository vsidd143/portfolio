import type { CertificationItem, JourneyItem } from '@/types';

export const journeyData: JourneyItem[] = [
  {
    id: 'bsc-cs',
    phase: 'Phase 01',
    title: 'B.Sc. Computer Science Foundation',
    period: {
      value: '[PLACEHOLDER: Start Year — Present (Third Year)]',
      isPlaceholder: true,
    },
    description:
      'Building core computer science fundamentals in programming, data structures, databases, and web architecture.',
  },
  {
    id: 'real-projects',
    phase: 'Phase 02',
    title: 'Shipping Web Projects (NOIR & Aarogya Dental)',
    period: {
      value: '[PLACEHOLDER: Year / Timeline]',
      isPlaceholder: true,
    },
    description:
      'Designed and built NOIR (luxury fashion e-commerce) and Aarogya Dental (premium dental clinic website), focusing on layout craft and responsive execution.',
  },
  {
    id: 'creative-automation',
    phase: 'Phase 03',
    title: '3D Web & AI Automation Focus',
    period: {
      value: 'Current Focus',
      isPlaceholder: false,
    },
    description:
      'Combining interactive 3D web engineering (Three.js, GSAP, WebGL) with practical AI chatbots, WhatsApp flows, and API automation.',
  },
];

/**
 * Certifications & Achievements — Verified items only.
 * Currently populated with clearly marked placeholders until verified entries are supplied.
 */
export const certificationsData: CertificationItem[] = [
  {
    id: 'cert-1',
    title: {
      value: '[PLACEHOLDER: Certification or Achievement Title]',
      isPlaceholder: true,
    },
    issuer: {
      value: '[PLACEHOLDER: Issuing Organization / Platform]',
      isPlaceholder: true,
    },
    date: {
      value: '[PLACEHOLDER: Month Year]',
      isPlaceholder: true,
    },
    credentialUrl: {
      value: '',
      isPlaceholder: true,
    },
  },
  {
    id: 'cert-2',
    title: {
      value: '[PLACEHOLDER: Second Certification or Academic Achievement]',
      isPlaceholder: true,
    },
    issuer: {
      value: '[PLACEHOLDER: Issuing Organization / Platform]',
      isPlaceholder: true,
    },
    date: {
      value: '[PLACEHOLDER: Month Year]',
      isPlaceholder: true,
    },
    credentialUrl: {
      value: '',
      isPlaceholder: true,
    },
  },
];
