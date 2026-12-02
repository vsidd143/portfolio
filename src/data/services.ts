import type { ServiceItem } from '@/types';

/**
 * Services & Capabilities — Offered capabilities, kept strictly separate
 * from completed client projects.
 */
export const servicesData: ServiceItem[] = [
  {
    id: 'business-portfolio-web',
    index: '01',
    title: 'Premium Business & Portfolio Websites',
    category: 'Web & 3D Development',
    description:
      'Custom-engineered websites with refined typography, responsive layouts, and fast production performance tailored to your brand.',
    capabilities: ['Responsive Architecture', 'Editorial Typography', 'SEO & Performance'],
  },
  {
    id: 'ecommerce-web',
    index: '02',
    title: 'E-Commerce Websites',
    category: 'Web & 3D Development',
    description:
      'Modern online storefronts with structured product catalogs, intuitive cart flows, and conversion-focused mobile experiences.',
    capabilities: ['Product Showcases', 'Cart & Checkout Flows', 'Mobile Commerce'],
  },
  {
    id: 'interactive-3d-web',
    index: '03',
    title: 'Interactive 3D & Animated Websites',
    category: 'Web & 3D Development',
    description:
      'Immersive web interfaces powered by Three.js, React Three Fiber, custom GLSL shaders, and GSAP scroll choreography.',
    capabilities: ['Three.js / R3F', 'GSAP ScrollTrigger', 'WebGL Shaders'],
  },
  {
    id: 'ai-chatbots',
    index: '04',
    title: 'AI Chatbot Development',
    category: 'AI & Automation',
    description:
      'Custom conversational assistants integrated with modern LLM APIs to handle FAQs, lead capture, and structured user queries.',
    capabilities: ['LLM Integration', 'Context Handling', 'Web & Messaging UI'],
  },
  {
    id: 'whatsapp-automation',
    index: '05',
    title: 'WhatsApp Automation',
    category: 'AI & Automation',
    description:
      'Automated WhatsApp messaging flows for customer inquiries, appointment reminders, notifications, and structured responses.',
    capabilities: ['Webhook Handling', 'Automated Replies', 'Lead Routing'],
  },
  {
    id: 'workflow-automation',
    index: '06',
    title: 'Business Workflow Automation',
    category: 'AI & Automation',
    description:
      'End-to-end digital workflows that connect forms, spreadsheets, CRMs, and notification channels to reduce repetitive manual tasks.',
    capabilities: ['Trigger-Action Pipelines', 'Data Sync', 'Error-Safe Retries'],
  },
  {
    id: 'api-integrations',
    index: '07',
    title: 'API Integrations & Custom Workflows',
    category: 'AI & Automation',
    description:
      'Reliable backend glue connecting third-party REST/webhook APIs, email services, and custom business logic securely.',
    capabilities: ['REST & Webhooks', 'Server-Side Validation', 'Secure Credential Handling'],
  },
];
