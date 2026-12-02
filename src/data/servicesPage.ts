export interface ServicesPageCategory {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  services: string[];
}

export const servicesPageData = {
  hero: {
    eyebrow: 'WHAT I DO / MY EXPERTISE',
    headlineLine1: 'BUILDING DIGITAL EXPERIENCES.',
    headlineLine2: "AUTOMATING WHAT'S NEXT.",
    description:
      'I combine creative design, modern web development, and intelligent automation to transform ideas into powerful digital experiences and scalable business solutions.',
    indexLabel: '00 / SERVICES',
    scrollLabel: 'Scroll to explore',
  },
  marquee: {
    items: ['DESIGN', 'DEVELOP', 'AUTOMATE', 'INNOVATE', 'EXPERIENCE'],
  },
  explorer: {
    heading: 'Capabilities & Architecture',
    subheading:
      'Seven specialized disciplines spanning custom engineering, interactive 3D interfaces, AI systems, and end-to-end business automation.',
    categories: [
      {
        id: 'website-development',
        number: '01',
        title: 'WEBSITE DEVELOPMENT',
        shortLabel: 'Architectural Web Systems',
        subtitle:
          'High-craft, responsive websites and custom web applications engineered for speed, clarity, and lasting impression.',
        services: [
          'Business Website Development',
          'Corporate Website Development',
          'Portfolio Website Development',
          'E-commerce Website Development',
          'Landing Page Development',
          'Custom Web Application Development',
          '3D Website Development',
          'Interactive Website Development',
          'Website Redesign & Modernization',
        ],
      },
      {
        id: 'ecommerce-solutions',
        number: '02',
        title: 'E-COMMERCE SOLUTIONS',
        shortLabel: 'Modular Commerce Engines',
        subtitle:
          'Conversion-focused online storefronts with seamless carts, payment gateways, and streamlined inventory operations.',
        services: [
          'Online Store Development',
          'Custom E-commerce Solutions',
          'Shopping Cart Integration',
          'Payment Gateway Integration',
          'Product & Inventory Management',
          'Order Management Systems',
        ],
      },
      {
        id: 'ui-ux-web-design',
        number: '03',
        title: 'UI/UX & WEB DESIGN',
        shortLabel: 'Editorial & Spatial Interfaces',
        subtitle:
          'Intuitive, visually refined digital interfaces blending editorial typography, prototyping, and responsive 3D craft.',
        services: [
          'UI/UX Design',
          'Website Design',
          'Responsive Web Design',
          '3D Web Design',
          'Interactive Web Experiences',
          'Website Prototyping',
        ],
      },
      {
        id: 'ai-development',
        number: '04',
        title: 'AI DEVELOPMENT',
        shortLabel: 'Intelligent Neural Agents',
        subtitle:
          'Custom conversational assistants, voice agents, and lead-capture systems powered by modern AI APIs.',
        services: [
          'AI Chatbot Development',
          'AI Customer Support Agents',
          'AI Voice Agent Development',
          'AI Virtual Assistants',
          'AI Lead Generation Systems',
          'AI Appointment Booking Systems',
          'Custom AI Solutions',
        ],
      },
      {
        id: 'whatsapp-automation',
        number: '05',
        title: 'WHATSAPP AUTOMATION',
        shortLabel: 'Conversational Messaging Flows',
        subtitle:
          'Automated WhatsApp workflows for instant support, booking, lead qualification, and timely customer follow-ups.',
        services: [
          'WhatsApp Chatbot Development',
          'WhatsApp AI Automation',
          'WhatsApp Appointment Booking',
          'WhatsApp Customer Support Automation',
          'WhatsApp Lead Generation',
          'WhatsApp Notification Automation',
          'WhatsApp Follow-up Automation',
        ],
      },
      {
        id: 'business-process-automation',
        number: '06',
        title: 'BUSINESS PROCESS AUTOMATION',
        shortLabel: 'Connected Pipeline Infrastructure',
        subtitle:
          'Reliable trigger-action workflows uniting CRMs, spreadsheets, email, and third-party APIs without manual friction.',
        services: [
          'Workflow Automation',
          'CRM Automation',
          'Email Automation',
          'Google Sheets Automation',
          'Appointment Automation',
          'Customer Data Automation',
          'API Integration',
          'Third-Party Software Integration',
        ],
      },
      {
        id: 'website-maintenance-support',
        number: '07',
        title: 'WEBSITE MAINTENANCE & SUPPORT',
        shortLabel: 'Resilient Lifecycle Care',
        subtitle:
          'Ongoing performance tuning, security hardening, SEO optimization, and seamless migrations to keep platforms fast.',
        services: [
          'Website Maintenance',
          'Website Performance Optimization',
          'Website Security Optimization',
          'Website Bug Fixing',
          'Website Migration',
          'Website SEO Optimization',
        ],
      },
    ] satisfies ServicesPageCategory[],
  },
  cta: {
    headlineLine1: 'HAVE AN IDEA?',
    headlineLine2: "LET'S MAKE IT REAL.",
    supporting:
      "Whether you need a powerful website, an intelligent AI solution, or automated business workflows, let's create something meaningful.",
    buttonLabel: "LET'S TALK ABOUT YOUR PROJECT",
  },
};
