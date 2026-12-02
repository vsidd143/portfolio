export interface PlaceholderField {
  value: string;
  isPlaceholder: boolean;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  isPlaceholder: boolean;
}

export interface ProfileData {
  name: string;
  firstName: string;
  lastName: string;
  tagline: string;
  role: string;
  about: {
    lead: string;
    paragraphs: string[];
    location: PlaceholderField;
    availability: PlaceholderField;
  };
  education: {
    degree: string;
    year: string;
    institution: PlaceholderField;
    expectedGraduation: PlaceholderField;
    cgpa: PlaceholderField;
    coursework: string[];
  };
  resume: {
    summary: string;
    pdfUrl: PlaceholderField;
    lastUpdated: PlaceholderField;
    highlights: string[];
  };
  socials: SocialLink[];
  contactEmail: PlaceholderField;
}

export interface ProjectCaseStudy {
  overview: string;
  challenge: PlaceholderField;
  solution: PlaceholderField;
  architectureNotes: PlaceholderField;
  techStack: string[];
  deliverables: string[];
  liveUrl: PlaceholderField;
  githubUrl: PlaceholderField;
  screenshots: {
    src: string;
    alt: string;
    isPlaceholder: boolean;
  }[];
}

export interface ProjectItem {
  id: 'noir' | 'aarogya-dental' | 'roomai';
  index: string;
  title: string;
  category: string;
  shortDescription: string;
  status: 'Completed';
  year: PlaceholderField;
  accentTone: string;
  caseStudy: ProjectCaseStudy;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  category: 'Web & 3D Development' | 'AI & Automation';
  description: string;
  capabilities: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  items: string[];
}

export interface ExploringItem {
  id: string;
  topic: string;
  area: string;
  note: string;
}

export interface JourneyItem {
  id: string;
  phase: string;
  title: string;
  period: PlaceholderField;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: PlaceholderField;
  issuer: PlaceholderField;
  date: PlaceholderField;
  credentialUrl: PlaceholderField;
}

export interface ContactFormPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  company: string; // Honeypot field
  token: string;   // HMAC challenge token
}

export interface ContactApiResponse {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;
  code?: 'VALIDATION_ERROR' | 'SPAM_DETECTED' | 'RATE_LIMITED' | 'CONFIG_MISSING' | 'EMAIL_FAILED';
}
