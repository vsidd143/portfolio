import type { ProfileData } from '@/types';

export const profileData: ProfileData = {
  name: 'Stephen Mailabathula',
  firstName: 'Stephen',
  lastName: 'Mailabathula',
  tagline:
    "Backed by years of experience, I design immersive digital spaces that strengthen your online presence. Let's work together to shape the future of digital interaction.",
  role: 'Web Developer & AI Automation Builder',
  about: {
    lead: 'I build interactive web experiences and practical AI automation systems — combining modern frontend engineering, 3D graphics, and API-driven workflows.',
    paragraphs: [
      'I’m a passionate front-end developer based in Mumbai with a strong eye for design. Dedicated to crafting seamless user experiences, I specialize in bringing web applications to life using clean, efficient code.',
      '[PLACEHOLDER: Add a personal paragraph about your background, design philosophy, or what drives your engineering work.]',
    ],
    location: {
      value: 'Mumbai,India',
      isPlaceholder: true,
    },
    availability: {
      value: 'Open to work on new projects',
      isPlaceholder: true,
    },
  },
  education: {
    degree: 'Bachelor of Science in Computer Science (B.Sc. CS)',
    year: 'Third Year (Currently Pursuing)',
    institution: {
      value: '[PLACEHOLDER: College / University Name]',
      isPlaceholder: true,
    },
    expectedGraduation: {
      value: '[PLACEHOLDER: Expected Graduation Year]',
      isPlaceholder: true,
    },
    cgpa: {
      value: '[PLACEHOLDER: CGPA / Academic Standing]',
      isPlaceholder: true,
    },
    coursework: [
      'Data Structures & Algorithms',
      'Web Technologies',
      'Database Management Systems',
      'Object-Oriented Programming',
      'Computer Networks',
    ],
  },
  resume: {
    summary:
      "Backed by years of experience, I design immersive digital spaces that strengthen your online presence. Let's work together to shape the future of digital interaction. Third-year B.Sc. Computer Science student with completed web projects (NOIR, Aarogya Dental) and capabilities spanning interactive 3D websites, e-commerce, and AI/WhatsApp workflow automation.",
    pdfUrl: {
      value: '[PLACEHOLDER: /resume/Stephen-Mailabathula-Resume.pdf]',
      isPlaceholder: true,
    },
    lastUpdated: {
      value: '[PLACEHOLDER: Month Year]',
      isPlaceholder: true,
    },
    highlights: [
      'Education: Third-Year B.Sc. Computer Science',
      'Completed Projects: NOIR (Luxury Fashion E-Commerce), Aarogya Dental (Dental Clinic Website)',
      'Capabilities: Next.js, TypeScript, Three.js / R3F, GSAP, AI & WhatsApp Workflow Automation',
    ],
  },
  contactEmail: {
    value: 'mailabathulastephen185@gmail.com',
    isPlaceholder: true,
  },
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/mailabathulastephen185-cmyk',
      isPlaceholder: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: '#contact',
      isPlaceholder: true,
    },
    {
      id: 'twitter',
      label: 'X / Twitter',
      href: '#contact',
      isPlaceholder: true,
    },
  ],
};
