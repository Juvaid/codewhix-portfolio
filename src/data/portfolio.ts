export type ExperienceTrack = 'infrastructure' | 'development' | 'security';

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  mountPath: string;
  url: string;
  category: 'code' | 'social' | 'contact' | 'project';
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
  tracks: ExperienceTrack[];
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
  role: 'Systems Architect, Full-Stack Developer & Security Researcher',
  availability: 'STATUS: ONLINE',
  email: 'codewhix.dev@gmail.com',
  bio: 'Building resilient hosting infrastructure, low-latency game servers, and full-stack web software. 6+ years in the hosting industry, currently exploring offensive/defensive cybersecurity and shipping security tooling.',
};

export const QUICK_LINKS: SocialLink[] = [
  {
    id: 'sec-scan',
    label: 'sec//scan',
    handle: 'sec-scan-iota.vercel.app',
    mountPath: '/usr/bin/sec-scan',
    url: 'https://sec-scan-iota.vercel.app/',
    category: 'project',
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@codewhixdev-bit',
    mountPath: '/dev/github',
    url: 'https://github.com/codewhixdev-bit',
    category: 'code',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/sai-akshith',
    mountPath: '/dev/linkedin',
    url: 'https://www.linkedin.com/in/sai-akshith-b47a6643b',
    category: 'social',
  },
  {
    id: 'email',
    label: 'Direct Email',
    handle: 'codewhix.dev@gmail.com',
    mountPath: '/bin/mail',
    url: 'mailto:codewhix.dev@gmail.com',
    category: 'contact',
  },
];

export const INFO_CARDS: InfoCardItem[] = [
  {
    id: 'stack',
    windowTitle: 'STACK.JSON',
    heading: 'Core Stack & Infrastructure',
    summary:
      'Production tools for full-stack apps, backend APIs, and containerized deployments.',
    items: [
      'Frontend: React, Next.js, HTML5, TypeScript',
      'Backend & Scripting: Python, FastAPI, Node.js, Laravel, Java, C, Bash',
      'Cloud & DevOps: AWS, Docker, MariaDB, Git, GitHub',
      'Deployment: Vercel, Render, Railway, Heroku',
    ],
    badge: '0x01',
  },
  {
    id: 'domain',
    windowTitle: 'DOMAIN.MD',
    heading: 'Infrastructure & Systems',
    summary:
      'Multi-year experience managing high-availability environments and real-time backends.',
    items: [
      'Hosting Industry (6+ Yrs): Server provisioning, Linux administration, uptime optimization',
      'Game Server Dev (4+ Yrs): Custom server logic, performance tuning, low-latency networking',
      'Web Engineering (4+ Yrs): End-to-end web architecture, REST APIs, relational databases',
      'Workflow Automation: Bash scripting & Dockerized service orchestration',
    ],
    badge: '0x02',
  },
  {
    id: 'sec',
    windowTitle: 'SEC.LOG',
    heading: 'Active Research & Builds',
    summary:
      'Current cybersecurity studies and live security tooling in active development.',
    items: [
      'Featured Project: sec//scan web security & vulnerability scanning utility (sec-scan-iota.vercel.app)',
      'Cybersecurity Studies: Network security, vulnerability assessment, system hardening',
      'Industry Internship: Cloud & hosting operations at LordCloud (WeebPoll Technologies Pvt. Ltd.)',
    ],
    badge: '0x03',
  },
];

export const WORK_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-1',
    commitHash: '7f9a1c4',
    period: 'Present',
    role: 'Intern',
    company: 'LordCloud (WeebPoll Technologies Pvt. Ltd., India)',
    tracks: ['infrastructure'],
    summary:
      'Working on cloud hosting infrastructure, server operations, and technical support workflows at an Indian game and VPS hosting provider.',
    highlights: [
      'Managing VPS and game hosting node operations, container provisioning, and Linux system workflows.',
      'Automating routine diagnostics and support tooling with Bash and Docker.',
    ],
    stack: ['Linux', 'Docker', 'Bash', 'Cloud Hosting'],
  },
  {
    id: 'exp-2',
    commitHash: '5d8e2a9',
    period: 'Active Project',
    role: 'Creator & Developer',
    company: 'sec//scan',
    tracks: ['security', 'development'],
    summary:
      'Built and deployed sec//scan (sec-scan-iota.vercel.app), a web-based security scanning tool built alongside ongoing cybersecurity coursework.',
    highlights: [
      'Designed a full-stack vulnerability and web security scanning interface backed by FastAPI and Python.',
      'Deployed live on Vercel with source hosted at github.com/codewhixdev-bit/sec-scan.',
    ],
    stack: ['React', 'Next.js', 'FastAPI', 'Python', 'Vercel'],
  },
  {
    id: 'exp-3',
    commitHash: '4e2b8d1',
    period: '6+ Years Experience',
    role: 'Hosting Industry Specialist',
    company: 'Cloud & Server Operations',
    tracks: ['infrastructure'],
    summary:
      '6+ years of hands-on experience managing web and server hosting environments, containerization, and automated deployments.',
    highlights: [
      'Provisioned and maintained high-availability Linux servers, MariaDB databases, and Docker stacks.',
      'Streamlined deployment pipelines and uptime monitoring across cloud providers.',
    ],
    stack: ['AWS', 'Docker', 'MariaDB', 'Bash', 'Git'],
  },
  {
    id: 'exp-4',
    commitHash: '9c3a0f2',
    period: '4+ Years Experience',
    role: 'Game Server Developer',
    company: 'Multiplayer Infrastructure',
    tracks: ['infrastructure', 'development'],
    summary:
      '4+ years developing, optimizing, and maintaining custom multiplayer game server environments for stability and low latency.',
    highlights: [
      'Engineered custom server logic and low-latency networking configurations for live multiplayer worlds.',
      'Profiled and tuned JVM/native runtime performance under concurrent player loads.',
    ],
    stack: ['Java', 'C', 'Python', 'Bash', 'Linux'],
  },
  {
    id: 'exp-5',
    commitHash: '1a5d7e8',
    period: '4+ Years Experience',
    role: 'Full-Stack Web Developer',
    company: 'Independent & Client Projects',
    tracks: ['development'],
    summary:
      '4+ years building responsive frontends, backend APIs, and database-driven web applications across modern cloud platforms.',
    highlights: [
      'Delivered end-to-end web architectures using React, Next.js, Node.js, Laravel, and FastAPI.',
      'Deployed production workloads across Vercel, Render, Railway, and Heroku.',
    ],
    stack: ['React', 'Next.js', 'Node.js', 'Laravel', 'FastAPI', 'MariaDB'],
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-sec-scan',
    title: 'sec//scan',
    year: '2026',
    description:
      'Web-based security and vulnerability scanning utility built alongside ongoing cybersecurity coursework.',
    stack: ['React', 'Next.js', 'FastAPI', 'Python', 'Vercel'],
    liveUrl: 'https://sec-scan-iota.vercel.app/',
    repoUrl: 'https://github.com/codewhixdev-bit/sec-scan',
  },
];
