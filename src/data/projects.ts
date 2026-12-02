import type { ProjectItem } from '@/types';

/**
 * Completed Projects — NOIR, Aarogya Dental, and ROOMAI.
 * Live URLs and real screenshots wired from deployed Vercel sites.
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'noir',
    index: '01',
    title: 'NOIR',
    category: 'Luxury Fashion E-Commerce',
    shortDescription:
      'A luxury fashion e-commerce website designed around editorial visual hierarchy, tactile product presentation, and seamless shopping flows.',
    status: 'Completed',
    year: {
      value: '2025',
      isPlaceholder: false,
    },
    accentTone: '#28282b',
    caseStudy: {
      overview:
        'NOIR is a luxury fashion e-commerce website built to deliver an editorial, high-contrast digital storefront experience across Men, Women, Kids, and New Arrivals.',
      challenge: {
        value:
          'Luxury fashion storefronts often feel cluttered when balancing rich lookbook photography with fast category filtering, size selection, and smooth cart interactions on mobile.',
        isPlaceholder: false,
      },
      solution: {
        value:
          'Designed an editorial monochrome grid with crisp typography, category-first navigation (Men, Women, Kids, New Arrivals), tactile hover states, and streamlined product browsing.',
        isPlaceholder: false,
      },
      architectureNotes: {
        value:
          'Built with Next.js, React, and TypeScript using modular product sections, responsive CSS animations, and continuous production deployment on Vercel.',
        isPlaceholder: false,
      },
      techStack: [
        'Next.js / React',
        'TypeScript',
        'Responsive CSS / Animations',
        'Vercel Deployment',
      ],
      deliverables: [
        'Editorial storefront UI',
        'Product catalog & category views (Men, Women, Kids, New Arrivals)',
        'Responsive mobile & desktop shopping layout',
      ],
      liveUrl: {
        value: 'https://noir-fashion-six.vercel.app/',
        isPlaceholder: false,
      },
      githubUrl: {
        value: 'https://github.com/vsidd143/Noir-Fashion',
        isPlaceholder: false,
      },
      screenshots: [
        {
          src: '/images/projects/noir-hero.png',
          alt: 'NOIR luxury fashion e-commerce hero storefront',
          isPlaceholder: false,
        },
        {
          src: '/images/projects/noir-detail.png',
          alt: 'NOIR collections and shop by category view',
          isPlaceholder: false,
        },
      ],
    },
  },
  {
    id: 'aarogya-dental',
    index: '02',
    title: 'Aarogya Dental',
    category: 'Healthcare & Clinic Website',
    shortDescription:
      'A premium dental clinic website crafted for clarity, patient trust, and effortless appointment inquiry across desktop and mobile.',
    status: 'Completed',
    year: {
      value: '2026',
      isPlaceholder: false,
    },
    accentTone: '#3c4a42',
    caseStudy: {
      overview:
        'Aarogya Dental is a premium dental clinic website focused on approachable healthcare communication, treatment clarity, and responsive patient consultation flows.',
      challenge: {
        value:
          'Healthcare websites frequently overwhelm patients with dense clinical copy and confusing navigation, making it harder to understand treatments or book a consultation quickly.',
        isPlaceholder: false,
      },
      solution: {
        value:
          'Structured the site around calm visual hierarchy, clear treatment breakdowns, doctor credibility sections, FAQs, and frictionless mobile-first appointment inquiry flows.',
        isPlaceholder: false,
      },
      architectureNotes: {
        value:
          'Engineered with semantic HTML, accessible form validation, responsive UI/UX patterns, and optimized static/edge delivery on Vercel.',
        isPlaceholder: false,
      },
      techStack: [
        'Modern Web Stack',
        'Responsive UI/UX',
        'Accessible Forms & Navigation',
        'Vercel Deployment',
      ],
      deliverables: [
        'Clinic landing & services architecture',
        'Treatment, doctors & FAQ information layout',
        'Mobile-first responsive design',
      ],
      liveUrl: {
        value: 'https://aarogya-dental.vercel.app/',
        isPlaceholder: false,
      },
      githubUrl: {
        value: 'https://github.com/vsidd143/Aarogya-Dental-Clinic-Website',
        isPlaceholder: false,
      },
      screenshots: [
        {
          src: '/images/projects/aarogya-hero.png',
          alt: 'Aarogya Dental clinic homepage hero',
          isPlaceholder: false,
        },
        {
          src: '/images/projects/aarogya-detail.png',
          alt: 'Aarogya Dental clinical imagery showcase',
          isPlaceholder: false,
        },
      ],
    },
  },
  {
    id: 'roomai',
    index: '03',
    title: 'ROOMAI',
    category: 'AI Interior Design Platform',
    shortDescription:
      'An AI-powered interior design studio that transforms living spaces with intelligent recommendations and personalized room makeovers across 10+ room types.',
    status: 'Completed',
    year: {
      value: '2026',
      isPlaceholder: false,
    },
    accentTone: '#1b2436',
    caseStudy: {
      overview:
        'ROOMAI is an AI-driven interior intelligence web application enabling users to sign in and reimagine rooms with personalized design recommendations across 10+ room types.',
      challenge: {
        value:
          'Creating an intuitive AI interior design experience that handles user authentication, room-type selection, and visual redesign workflows without feeling overly technical.',
        isPlaceholder: false,
      },
      solution: {
        value:
          'Crafted a focused dark-mode studio interface with a clean sign-in flow, guided style and room-type controls across 10+ room categories, and clear visual feedback.',
        isPlaceholder: false,
      },
      architectureNotes: {
        value:
          'Built with Next.js and TypeScript, integrating authenticated user sessions, AI interior generation workflows, and responsive cloud hosting on Vercel.',
        isPlaceholder: false,
      },
      techStack: [
        'Next.js',
        'TypeScript',
        'AI Interior Workflow',
        'Vercel Deployment',
      ],
      deliverables: [
        'AI design studio & authentication interface',
        'Multi-room transformation workflow (10+ room types)',
        'Responsive dark-mode editorial UI',
      ],
      liveUrl: {
        value: 'https://ai-room-designer-phi.vercel.app/login',
        isPlaceholder: false,
      },
      githubUrl: {
        value: 'https://github.com/vsidd143/Ai-Interior-Design-Masterpiece',
        isPlaceholder: false,
      },
      screenshots: [
        {
          src: '/images/projects/ai-room-designer-hero.png',
          alt: 'ROOMAI smart interiors studio and authentication screen',
          isPlaceholder: false,
        },
      ],
    },
  },
];
