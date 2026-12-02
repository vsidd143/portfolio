export interface AboutServiceCategory {
  id: string;
  number: string;
  title: string;
  description: string;
  items: string[];
}

export interface AboutProcessStage {
  number: string;
  title: string;
  summary: string;
}

export interface AboutWorkflowStep {
  number: string;
  title: string;
  detail: string;
}

export const aboutPageData = {
  hero: {
    eyebrow: 'About · Siddharth Vishwakarma',
    lines: [
      'Creating digital',
      'experiences through',
      'design, technology',
      'and imagination.',
    ],
    portraitPlaceholderLabel: 'Portrait Space — Photo Coming Soon',
  },
  statement: {
    eyebrow: '01 / Philosophy',
    words: [
      { text: 'The', bold: false },
      { text: 'front-end', bold: true },
      { text: "developer's", bold: true },
      { text: 'role', bold: false },
      { text: 'is', bold: false },
      { text: 'to', bold: false },
      { text: 'turn', bold: false },
      { text: 'ideas', bold: true },
      { text: 'into', bold: false },
      { text: 'meaningful', bold: true },
      { text: 'digital', bold: true },
      { text: 'experiences.', bold: true },
    ],
    introHeading: 'Self-Taught Builder & B.Sc. CS Student',
    introParagraphs: [
      'I’m a passionate front-end developer based in Mumbai with a strong eye for design. Dedicated to crafting seamless user experiences, I specialize in bringing web applications to life using clean, efficient code.',
      'Currently pursuing my Third Year in B.Sc. Computer Science, my independent learning background equips me to solve complex problems creatively and efficiently — from luxury e-commerce storefronts and healthcare platforms to AI-powered interior design tools.',
    ],
  },
  services: {
    eyebrow: '02 / Capabilities',
    heading: 'Services',
    categories: [
      {
        id: 'software-engineering',
        number: '01',
        title: 'Software Engineering',
        description:
          'I build modern digital solutions focused on performance, functionality, scalability and exceptional user experiences.',
        items: [
          'Web Development',
          'Landing Page Development',
          '3D Website Creation',
          'Desktop App Development',
          'Mobile App Development',
          'E-commerce Solutions',
          'CMS Development',
          'Cloud Solutions',
          'QA & Testing',
        ],
      },
      {
        id: 'seo-strategy',
        number: '02',
        title: 'SEO Optimization & Strategy',
        description:
          'I focus on improving website visibility, organic discovery, search performance and long-term digital growth.',
        items: [
          'Keyword Research',
          'On-Page SEO',
          'Off-Page SEO',
          'Technical SEO',
          'Local SEO',
          'Content Optimization',
          'Competitor Analysis',
          'Analytics & Reporting',
        ],
      },
      {
        id: 'ux-ui-design',
        number: '03',
        title: 'UX/UI Design',
        description:
          'I design engaging, intuitive and visually refined digital interfaces that combine usability with creativity.',
        items: [
          'User Research',
          'Wireframing & Prototyping',
          'Visual Design',
          'Interaction Design',
          'Usability Testing',
          'Responsive Design',
        ],
      },
    ] satisfies AboutServiceCategory[],
  },
  process: {
    eyebrow: '03 / Development Lifecycle',
    heading: 'Process',
    lead: 'Every engagement moves through nine deliberate stages — from early discovery to resilient post-launch care.',
    stages: [
      {
        number: '01',
        title: 'Requirement Gathering',
        summary: 'Clarifying business objectives, user needs, technical scope, and success metrics.',
      },
      {
        number: '02',
        title: 'Wireframing & Prototyping',
        summary: 'Mapping information architecture, core flows, and interactive structural blueprints.',
      },
      {
        number: '03',
        title: 'Design & UI/UX',
        summary: 'Crafting cohesive visual systems, typography hierarchy, and motion direction.',
      },
      {
        number: '04',
        title: 'Development',
        summary: 'Engineering modular, accessible components with clean TypeScript and modern frameworks.',
      },
      {
        number: '05',
        title: 'Integration',
        summary: 'Connecting APIs, CMS sources, authentication, and AI or automation workflows.',
      },
      {
        number: '06',
        title: 'Testing & QA',
        summary: 'Validating cross-browser behavior, responsiveness, accessibility, and edge cases.',
      },
      {
        number: '07',
        title: 'Optimization',
        summary: 'Tuning Core Web Vitals, bundle size, asset loading, and 60fps animation smoothness.',
      },
      {
        number: '08',
        title: 'Deployment',
        summary: 'Shipping cleanly to production with environment verification and domain checks.',
      },
      {
        number: '09',
        title: 'Maintenance & Support',
        summary: 'Monitoring performance, iterating on feedback, and keeping systems dependable.',
      },
    ] satisfies AboutProcessStage[],
  },
  workflow: {
    eyebrow: '04 / Execution Cadence',
    heading: 'Workflow',
    description:
      'My workflow focuses on thoughtful planning, efficient development, collaboration, quality and continuous improvement to deliver polished digital experiences.',
    steps: [
      { number: '01', title: 'Project Kickoff', detail: 'Aligning on vision, priorities, and delivery milestones.' },
      { number: '02', title: 'Research & Planning', detail: 'Auditing references, constraints, and technical architecture.' },
      { number: '03', title: 'Design Review', detail: 'Validating layout rhythm, contrast, and responsive breakpoints.' },
      { number: '04', title: 'Environment Setup', detail: 'Configuring TypeScript, linting, styling tokens, and tooling.' },
      { number: '05', title: 'Coding Standards', detail: 'Enforcing modular patterns, semantic markup, and clean types.' },
      { number: '06', title: 'Version Control', detail: 'Structured commits and isolated branches for safe iteration.' },
      { number: '07', title: 'Component Development', detail: 'Building reusable, accessible UI primitives and motion hooks.' },
      { number: '08', title: 'Cross-Functional Collaboration', detail: 'Tight feedback loops across design, product, and engineering.' },
      { number: '09', title: 'Code Review', detail: 'Inspecting edge cases, performance, and maintainability.' },
      { number: '10', title: 'Continuous Integration', detail: 'Automated typechecks, lint gates, and production build checks.' },
      { number: '11', title: 'User Testing', detail: 'Verifying real interactions across desktop, tablet, and mobile.' },
      { number: '12', title: 'Final Review & Signoff', detail: 'Polishing micro-interactions, copy accuracy, and SEO metadata.' },
      { number: '13', title: 'Launch', detail: 'Zero-downtime rollout with live smoke testing.' },
      { number: '14', title: 'Post-Launch Activities', detail: 'Observing analytics, refinements, and ongoing enhancements.' },
    ] satisfies AboutWorkflowStep[],
  },
  contactCta: {
    eyebrow: '05 / Next Step',
    heading: "Let's create something extraordinary together.",
    supporting: 'Have an idea, a project or a challenge? Let’s bring it to life.',
    buttonLabel: 'Get in Touch',
  },
};
