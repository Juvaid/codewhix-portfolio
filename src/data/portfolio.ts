export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  mountPath: string;
  url: string;
  category: 'code' | 'social' | 'contact' | 'writing';
}

export interface InfoCardItem {
  id: string;
  windowTitle: string;
  heading: string;
  summary: string;
  items: string[];
  badge: string;
}

export interface ExperienceItem {
  id: string;
  commitHash: string;
  period: string;
  role: string;
  company: string;
  location: string;
  track: 'engineering' | 'design';
  summary: string;
  highlights: string[];
  stack: string[];
}

export const PORTFOLIO_PROFILE = {
  handle: 'codewhix',
  monogram: 'CW',
  tty: 'codewhix@tty1',
  role: 'Product Engineer & Interface Architect',
  location: 'Remote / UTC+5:30',
  availability: 'STATUS: AVAILABLE',
  email: 'hello@codewhix.dev',
  bio: 'Building fast, tactile web software, terminal-grade interfaces, and resilient design systems. Focused on React, TypeScript, and stripped-back retro computing craft.',
  terminalSpecs: [
    { key: 'USER', value: 'codewhix' },
    { key: 'SHELL', value: 'zsh 5.9 + nvim' },
    { key: 'STACK', value: 'React 19 / TypeScript / Tailwind' },
    { key: 'FOCUS', value: 'Design Systems & Web Perf' },
  ],
};

export const QUICK_LINKS: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@codewhix',
    mountPath: '/dev/github',
    url: 'https://github.com',
    category: 'code',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/codewhix',
    mountPath: '/dev/linkedin',
    url: 'https://linkedin.com',
    category: 'social',
  },
  {
    id: 'notes',
    label: 'Field Notes',
    handle: 'notes.codewhix.dev',
    mountPath: '/var/notes',
    url: 'https://example.com',
    category: 'writing',
  },
  {
    id: 'email',
    label: 'Direct Email',
    handle: 'hello@codewhix.dev',
    mountPath: '/bin/mail',
    url: 'mailto:hello@codewhix.dev',
    category: 'contact',
  },
];

export const INFO_CARDS: InfoCardItem[] = [
  {
    id: 'stack',
    windowTitle: 'STACK.JSON',
    heading: 'Frontend & Systems',
    summary:
      'Production tools for shipping crisp interfaces and reliable web apps.',
    items: [
      'TypeScript & React 19',
      'Tailwind CSS v4 & CSS Grid',
      'Next.js & Vite',
      'Node.js & PostgreSQL',
      'Playwright & Vitest',
    ],
    badge: '0x01',
  },
  {
    id: 'craft',
    windowTitle: 'CRAFT.MD',
    heading: 'Design Engineering',
    summary:
      'Bridging visual direction and component code without handoff friction.',
    items: [
      'Monochrome & Terminal UI Systems',
      'Tokenized Component Libraries',
      'Keyboard & Screen-Reader A11y',
      'Compositor-Only Micro-Interactions',
    ],
    badge: '0x02',
  },
  {
    id: 'exploring',
    windowTitle: 'LAB.LOG',
    heading: 'On The Workbench',
    summary:
      'Weekend experiments and technical rabbit holes in active rotation.',
    items: [
      'Local-first sync engines (CRDTs)',
      'Zero-dependency CLI utilities',
      'Web Audio tactile feedback cues',
      'High-contrast typography systems',
    ],
    badge: '0x03',
  },
];

export const WORK_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-1',
    commitHash: 'a4f9c2d',
    period: '2024 - Present',
    role: 'Senior Design Engineer',
    company: 'TapeDeck Labs',
    location: 'Remote',
    track: 'engineering',
    summary:
      'Leading the web studio interface and shared component system for a browser-based audio workspace.',
    highlights: [
      'Architected a 40+ component Tailwind & Radix UI kit with strict keyboard navigation and sub-16ms interaction feedback.',
      'Reduced initial bundle size by 34% through route-level code splitting and zero-runtime CSS tokens.',
    ],
    stack: ['React', 'TypeScript', 'Tailwind v4', 'Web Audio API'],
  },
  {
    id: 'exp-2',
    commitHash: '8b21e0f',
    period: '2022 - 2024',
    role: 'Frontend Engineer',
    company: 'Northstar Telemetry',
    location: 'San Francisco, CA',
    track: 'engineering',
    summary:
      'Built real-time observability dashboards, query builders, and incident timelines for infrastructure teams.',
    highlights: [
      'Shipped a virtualized log-stream viewer capable of rendering 50,000+ rows smoothly at 60fps.',
      'Collaborated with product design to unify 3 legacy products onto one accessible design system.',
    ],
    stack: ['TypeScript', 'Next.js', 'TanStack Query', 'Playwright'],
  },
  {
    id: 'exp-3',
    commitHash: '3d7c11a',
    period: '2020 - 2022',
    role: 'UI Engineer & Designer',
    company: 'PixelPress Studio',
    location: 'Seattle, WA',
    track: 'design',
    summary:
      'Designed and built editorial microsites, interactive product launches, and brand portals for early-stage startups.',
    highlights: [
      'Delivered 12 custom client sites from wireframes to production deployment on tight launch schedules.',
      'Created reusable terminal-editorial layout templates and automated visual regression checks.',
    ],
    stack: ['React', 'Figma', 'CSS Grid', 'Playwright'],
  },
];
