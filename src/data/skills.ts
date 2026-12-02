import type { ExploringItem, SkillCategory } from '@/types';

export const skillsData: SkillCategory[] = [
  {
    id: 'frontend-3d',
    title: 'Frontend & Interactive 3D',
    items: [
      'TypeScript',
      'React & Next.js',
      'Three.js & React Three Fiber',
      'GSAP & ScrollTrigger',
      'GLSL Shaders',
      'SCSS / CSS Modules',
      'HTML5 & Semantic Accessibility',
    ],
  },
  {
    id: 'backend-api',
    title: 'Backend & APIs',
    items: [
      'Node.js',
      'Next.js Route Handlers',
      'REST APIs & Webhooks',
      'Server-Side Validation',
      'Resend Email Integration',
    ],
  },
  {
    id: 'automation-ai',
    title: 'AI & Workflow Automation',
    items: [
      'LLM API Integrations',
      'AI Chatbot Flows',
      'WhatsApp Automation Concepts',
      'Custom Workflow Orchestration',
    ],
  },
  {
    id: 'tooling',
    title: 'Engineering & Tooling',
    items: ['Git & GitHub', 'ESLint & Strict TypeScript', 'Responsive Testing', 'Performance Profiling'],
  },
];

export const exploringData: ExploringItem[] = [
  {
    id: 'shaders',
    topic: 'Real-Time WebGL & GLSL Shaders',
    area: 'Graphics Programming',
    note: 'Studying Navier-Stokes fluid approximations, ping-pong framebuffers, and procedural noise displacement.',
  },
  {
    id: 'ai-agents',
    topic: 'AI-Assisted Workflow Automation',
    area: 'Automation Systems',
    note: 'Designing reliable webhook pipelines combining structured LLM outputs with messaging platforms.',
  },
  {
    id: 'motion-perf',
    topic: '60fps Motion Architecture',
    area: 'Frontend Performance',
    note: 'Balancing rich GSAP scroll choreography and 3D scenes with strict memory cleanup and mobile fallbacks.',
  },
];
