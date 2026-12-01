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
  track: 'engineering' | 'design';
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  description: string;
  stack: string[];
  liveUrl: string;
  repoUrl: string;
}

export const PORTFOLIO_PROFILE = {
  handle: 'code_whix',
  monogram: 'CW',
  tty: 'code_whix@tty1',
  role: 'Developer & Interface Engineer',
  availability: 'STATUS: ONLINE',
  email: 'hello@codewhix.dev',
  bio: 'Building fast, tactile web software, terminal-grade interfaces, and resilient design systems. Focused on React, TypeScript, and stripped-back retro computing craft.',
};

export const QUICK_LINKS: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@code_whix',
    mountPath: '/dev/github',
    url: 'https://github.com',
    category: 'code',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/code_whix',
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
      'Compositor-Only Motion',
    ],
    badge: '0x02',
  },
  {
    id: 'exploring',
    windowTitle: 'LAB.LOG',
    heading: 'On The Workbench',
    summary:
      'Experiments and technical rabbit holes in active rotation.',
    items: [
      'Local-first sync engines (CRDTs)',
      'Zero-dependency CLI utilities',
      'Web Audio synth feedback',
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
    track: 'engineering',
    summary:
      'Built real-time observability dashboards, query builders, and incident timelines for infrastructure teams.',
    highlights: [
      'Shipped a virtualized log-stream viewer capable of rendering 50,000+ rows smoothly at 60fps.',
      'Unified 3 legacy products onto one accessible design system.',
    ],
    stack: ['TypeScript', 'Next.js', 'TanStack Query', 'Playwright'],
  },
  {
    id: 'exp-3',
    commitHash: '3d7c11a',
    period: '2020 - 2022',
    role: 'UI Engineer & Designer',
    company: 'PixelPress Studio',
    track: 'design',
    summary:
      'Designed and built editorial microsites, interactive product launches, and brand portals.',
    highlights: [
      'Delivered 12 custom client sites from wireframes to production deployment.',
      'Created reusable terminal-editorial layout templates and automated visual regression checks.',
    ],
    stack: ['React', 'Figma', 'CSS Grid', 'Playwright'],
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    title: 'RetroKit Registry',
    year: '2026',
    description:
      'Copy-paste monochrome and terminal UI primitives built for Tailwind CSS v4 with full keyboard and ARIA support.',
    stack: ['React', 'Tailwind v4', 'TypeScript'],
    liveUrl: 'https://retroui.dev',
    repoUrl: 'https://github.com',
  },
  {
    id: 'proj-2',
    title: 'ChronoLog CLI',
    year: '2025',
    description:
      'A terminal-first work journal and changelog generator that exports clean Markdown timelines from git commits.',
    stack: ['Node.js', 'TypeScript', 'SQLite'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com',
  },
];
