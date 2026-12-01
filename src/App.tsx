import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SpaceFooter } from './components/SpaceFooter';

const DitherCanvas = lazy(() => import('./components/DitherCanvas'));
import {
  ArrowUpRightIcon,
  CheckIcon,
  CodeIcon,
  DiscordIcon,
  GitBranchIcon,
  GitHubIcon,
  GlobeIcon,
  LinkedInIcon,
  MailIcon,
  TerminalIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './components/Icons';
import {
  RetroBadge,
  RetroButton,
  RetroCard,
  RetroWindow,
} from './components/RetroUI';
import {
  FEATURED_PROJECTS,
  INFO_CARDS,
  PORTFOLIO_PROFILE,
  QUICK_LINKS,
  WORK_EXPERIENCE,
  type ExperienceTrack,
  type SocialLink,
} from './data/portfolio';
import { ambientSynth } from './utils/music';
import { playRetroCue } from './utils/sound';

gsap.registerPlugin(ScrollTrigger);

type TrackFilter = 'all' | ExperienceTrack;
type BgmStatus = 'off' | 'armed' | 'playing';

interface TerminalEntry {
  id: number;
  cmd: string;
  lines: string[];
}

const INITIAL_TERMINAL_LOG: TerminalEntry[] = [
  {
    id: 1,
    cmd: 'whoami',
    lines: [
      'code_whix :: Full-Stack Developer, Hosting Specialist & Cybersecurity Student',
      'focus: Cloud Hosting, Game Servers, Web Apps & Security Tooling',
    ],
  },
];

const SCRAMBLE_GLYPHS = '_#x01/\\*+-';
const BGM_PREF_KEY = 'code_whix_bgm_pref';

function readBgmPref(): 'on' | 'off' {
  try {
    return window.localStorage.getItem(BGM_PREF_KEY) === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
}

function writeBgmPref(pref: 'on' | 'off'): void {
  try {
    window.localStorage.setItem(BGM_PREF_KEY, pref);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function renderLinkIcon(category: SocialLink['category'], id: string) {
  if (id === 'discord') return <DiscordIcon size={18} />;
  if (id === 'github') return <GitHubIcon size={18} />;
  if (id === 'linkedin') return <LinkedInIcon size={18} />;
  if (category === 'contact') return <MailIcon size={18} />;
  if (category === 'project') return <TerminalIcon size={18} />;
  return <GlobeIcon size={18} />;
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgmButtonRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [heroTitle, setHeroTitle] = useState(PORTFOLIO_PROFILE.handle);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [bgmStatus, setBgmStatus] = useState<BgmStatus>('off');

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    setIsClient(true);
  }, []);
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({
    'exp-1': true,
    'exp-2': true,
    'exp-3': true,
    'exp-4': true,
    'exp-5': true,
  });
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLog, setTerminalLog] = useState<TerminalEntry[]>(
    INITIAL_TERMINAL_LOG,
  );

  // Attempt ambient terminal music on load (if preference is 'on');
  // if autoplay is blocked, unlock on first gesture outside the BGM toggle button
  useEffect(() => {
    if (readBgmPref() === 'off') {
      ambientSynth.stop();
      setBgmStatus('off');
      return;
    }

    let active = true;
    let unlocked = false;

    const tryStart = async () => {
      const state = await ambientSynth.start();
      if (!active) return;
      if (state === 'playing') {
        unlocked = true;
        setBgmStatus('playing');
      } else if (state === 'armed') {
        setBgmStatus('armed');
      }
    };

    void tryStart();

    const handleFirstGesture = async (e: Event) => {
      if (unlocked || readBgmPref() === 'off') return;
      if (
        e.target instanceof Node &&
        bgmButtonRef.current?.contains(e.target)
      ) {
        return;
      }
      const state = await ambientSynth.start();
      if (!active) return;
      if (state === 'playing') {
        unlocked = true;
        setBgmStatus('playing');
      }
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture);
    window.addEventListener('keydown', handleFirstGesture);

    return () => {
      active = false;
      ambientSynth.stop();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Dismiss toast on Escape key
  useEffect(() => {
    if (!toastMessage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToastMessage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toastMessage]);

  // Hero glyph-scramble + GSAP clip-path wipe & on-scroll staggered animations
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const target = PORTFOLIO_PROFILE.handle;
    let frame = 0;
    const totalFrames = 14;
    const scrambleTimer = window.setInterval(() => {
      frame += 1;
      const resolved = Math.floor((frame / totalFrames) * target.length);
      const next = target
        .split('')
        .map((ch, idx) =>
          idx < resolved
            ? ch
            : SCRAMBLE_GLYPHS[(frame + idx * 3) % SCRAMBLE_GLYPHS.length],
        )
        .join('');
      setHeroTitle(next);
      if (frame >= totalFrames) {
        window.clearInterval(scrambleTimer);
        setHeroTitle(target);
      }
    }, 24);

    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-wipe', {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.42,
        ease: 'power3.out',
        clearProps: 'clipPath',
      });

      gsap.from('.gsap-hero-item', {
        y: 8,
        opacity: 0.35,
        duration: 0.32,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gsap-hero-window', {
        y: 10,
        opacity: 0.35,
        duration: 0.36,
        delay: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-reveal-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-reveal-item');
        if (items.length === 0) return;
        gsap.from(items, {
          y: 18,
          opacity: 0,
          duration: 0.4,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.gsap-timeline-card').forEach((card) => {
        gsap.from(card, {
          y: 10,
          opacity: 0,
          duration: 0.32,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        });

        const node = card.querySelector('.gsap-timeline-node');
        if (node) {
          gsap.to(node, {
            backgroundColor: '#E07A38',
            borderColor: '#E07A38',
            duration: 0.18,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 68%',
              toggleActions: 'play none none reverse',
            },
          });
        }
      });

      gsap.fromTo(
        '.gsap-timeline-spine',
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: '.gsap-timeline-track',
            start: 'top 68%',
            end: 'bottom 68%',
            scrub: 0.15,
          },
        },
      );
    }, rootRef);

    return () => {
      window.clearInterval(scrambleTimer);
      setHeroTitle(target);
      ctx.revert();
    };
  }, []);

  // Keep ScrollTrigger measurements synced when timeline filters or logs toggle
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [trackFilter, expandedRoles]);

  const showToast = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopiedEmail(true);
      playRetroCue('confirm', bgmStatus !== 'off');
      showToast(`Copied ${PORTFOLIO_PROFILE.email}`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  const handleToggleBgm = async () => {
    if (bgmStatus === 'playing') {
      ambientSynth.stop();
      writeBgmPref('off');
      setBgmStatus('off');
      playRetroCue('toggle', true);
    } else {
      writeBgmPref('on');
      const state = await ambientSynth.start();
      setBgmStatus(state === 'playing' ? 'playing' : 'armed');
      playRetroCue('confirm', true);
    }
  };

  const handleFilterChange = (next: TrackFilter) => {
    setTrackFilter(next);
    playRetroCue('toggle', bgmStatus === 'playing');
  };

  const toggleRoleDetails = (id: string) => {
    setExpandedRoles((prev) => ({ ...prev, [id]: !prev[id] }));
    playRetroCue('toggle', bgmStatus === 'playing');
  };

  const runTerminalCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setTerminalLog([]);
      playRetroCue('toggle', bgmStatus === 'playing');
      return;
    }

    let lines: string[];
    if (cmd === 'help') {
      lines = [
        'cmds: whoami | cat stack.json | ls projects/ | ls links/ | git log --exp | music on/off | clear',
      ];
    } else if (cmd === 'whoami') {
      lines = [
        'code_whix :: Full-Stack Developer, Hosting Specialist & Cybersecurity Student',
        'focus: Cloud Hosting, Game Servers, Web Apps & Security Tooling',
      ];
    } else if (cmd === 'ls links/' || cmd === 'links') {
      lines = QUICK_LINKS.map((l) => `${l.mountPath} -> ${l.handle}`);
      document.getElementById('links')?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'ls projects/' || cmd === 'projects') {
      lines = ['sec-scan/ -> https://sec-scan-iota.vercel.app/'];
      document
        .getElementById('projects')
        ?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'cat stack.json' || cmd === 'stack' || cmd === 'skills') {
      lines = [
        'languages: [C, Python, Java, TypeScript, JS, Bash, HTML5]',
        'frameworks: [React, Next.js, FastAPI, Node.js, Laravel]',
        'infra_db: [AWS, Docker, MariaDB, Git, GitHub]',
        'deploy: [Vercel, Render, Railway, Heroku]',
      ];
      document.getElementById('info')?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'git log --exp' || cmd === 'exp') {
      lines = WORK_EXPERIENCE.map(
        (e) => `commit ${e.commitHash} ${e.role} @ ${e.company}`,
      );
      document
        .getElementById('experience')
        ?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'music on' || cmd === 'bgm on') {
      writeBgmPref('on');
      void ambientSynth.start().then((state) => {
        setBgmStatus(state === 'playing' ? 'playing' : 'armed');
      });
      lines = ['audio: ambient terminal synth enabled'];
    } else if (cmd === 'music off' || cmd === 'bgm off') {
      writeBgmPref('off');
      ambientSynth.stop();
      setBgmStatus('off');
      lines = ['audio: ambient terminal synth muted'];
    } else {
      lines = [`zsh: command not found: ${cmd}. Try 'help'.`];
    }

    setTerminalLog((prev) => [
      ...prev.slice(-3),
      { id: Date.now(), cmd: rawCmd.trim(), lines },
    ]);
    playRetroCue('confirm', bgmStatus === 'playing');
  };

  const handleTerminalSubmit = (e: FormEvent) => {
    e.preventDefault();
    runTerminalCommand(terminalInput);
    setTerminalInput('');
  };

  const filteredExperience =
    trackFilter === 'all'
      ? WORK_EXPERIENCE
      : WORK_EXPERIENCE.filter((item) => item.tracks.includes(trackFilter));

  return (
    <div ref={rootRef} id="top" className="relative min-h-screen text-ink">
      {/* Black Hole 8x8 Bayer Dither Background (client-only WebGL chunk) */}
      {isClient ? (
        <Suspense fallback={null}>
          <DitherCanvas />
        </Suspense>
      ) : null}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="font-mono text-xs text-ink-soft">[cw]</span>
            <span>{PORTFOLIO_PROFILE.handle}</span>
            <span
              className="animate-cursor inline-block h-3.5 w-1.5 bg-ink"
              aria-hidden="true"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 font-mono text-xs font-medium tracking-wide text-ink-soft md:flex"
          >
            <a
              href="#info"
              className="retro-transition transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              ./info
            </a>
            <a
              href="#links"
              className="retro-transition transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              ./links
            </a>
            <a
              href="#experience"
              className="retro-transition transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              ./timeline
            </a>
            <a
              href="#projects"
              className="retro-transition transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              ./projects
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              ref={bgmButtonRef}
              type="button"
              onClick={handleToggleBgm}
              aria-pressed={bgmStatus === 'playing'}
              aria-label={
                bgmStatus === 'playing'
                  ? 'Mute ambient music'
                  : 'Play ambient music'
              }
              title={
                bgmStatus === 'playing'
                  ? 'Ambient audio: ON'
                  : bgmStatus === 'armed'
                    ? 'Ambient audio: Click to play'
                    : 'Ambient audio: OFF'
              }
              className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center border retro-transition transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                bgmStatus === 'playing'
                  ? 'border-ink/80 bg-muted-paper text-ink'
                  : 'border-transparent bg-transparent text-ink-soft hover:border-line hover:text-ink'
              }`}
            >
              {bgmStatus === 'playing' ? (
                <VolumeOnIcon size={17} />
              ) : (
                <VolumeOffIcon size={17} />
              )}
            </button>

            <RetroButton
              onClick={handleCopyEmail}
              variant="secondary"
              className="min-h-[36px] px-3 py-1.5 text-xs"
            >
              {copiedEmail ? (
                <>
                  <CheckIcon size={14} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <MailIcon size={14} />
                  <span>Contact</span>
                </>
              )}
            </RetroButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero Section */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="gsap-hero-item mb-5 flex flex-wrap items-center gap-2.5">
              <RetroBadge inverted>
                <span
                  className="animate-cursor h-2 w-2 bg-paper"
                  aria-hidden="true"
                />
                {PORTFOLIO_PROFILE.availability}
              </RetroBadge>
            </div>

            <h1 className="gsap-hero-wipe font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {heroTitle}
            </h1>
            <p className="gsap-hero-item mt-3 font-mono text-sm font-bold text-ink sm:text-base">
              <span className="text-accent">&gt;</span> {PORTFOLIO_PROFILE.role}
            </p>

            <p className="gsap-hero-item mt-5 max-w-2xl text-sm leading-relaxed text-ink/90 drop-shadow-[0_1px_3px_rgba(11,10,9,0.95)] sm:text-base">
              {PORTFOLIO_PROFILE.bio}
            </p>

            <div className="gsap-hero-item mt-7 flex flex-wrap items-center gap-3.5">
              <RetroButton href="#experience" variant="primary">
                <GitBranchIcon size={16} />
                <span>git log --exp</span>
              </RetroButton>
              <RetroButton
                href={QUICK_LINKS[1].url}
                variant="secondary"
                external
              >
                <GitHubIcon size={16} />
                <span>GitHub</span>
                <ArrowUpRightIcon size={15} />
              </RetroButton>
            </div>
          </div>

          {/* Interactive Terminal Shell in Hero */}
          <div className="gsap-hero-window lg:col-span-5">
            <RetroWindow
              title="TTY1_SHELL.SH"
              tag="INTERACTIVE"
              invertedHeader
            >
              <div className="space-y-3.5 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-line pb-2.5 text-[11px] text-ink-soft">
                  <span>session: {PORTFOLIO_PROFILE.tty}</span>
                  <span>type &apos;help&apos;</span>
                </div>

                <div
                  aria-live="polite"
                  className="max-h-48 space-y-2.5 overflow-y-auto pr-1"
                >
                  {terminalLog.length === 0 ? (
                    <p className="text-ink-soft">
                      Terminal cleared. Type a command or click a preset below.
                    </p>
                  ) : (
                    terminalLog.map((entry) => (
                      <div key={entry.id} className="space-y-1">
                        <p className="font-bold text-ink">
                          <span className="text-ink-soft">$ </span>
                          {entry.cmd}
                        </p>
                        {entry.lines.map((line, i) => (
                          <p key={i} className="text-ink-soft">
                            {line}
                          </p>
                        ))}
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleTerminalSubmit}
                  className="flex items-center gap-2 border-t border-line pt-3"
                >
                  <label htmlFor="hero-cli" className="font-bold text-ink">
                    $
                  </label>
                  <input
                    id="hero-cli"
                    type="text"
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    placeholder="whoami, ls links/, music off..."
                    autoComplete="off"
                    className="w-full bg-transparent font-mono text-xs text-ink placeholder:text-ink-soft/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer border border-ink bg-ink px-2.5 py-1 text-[11px] font-bold text-paper retro-transition transition-colors hover:bg-[#D4D4D8]"
                  >
                    RUN
                  </button>
                </form>

                <div className="flex flex-wrap gap-1.5 border-t border-line/60 pt-3">
                  {(
                    [
                      'whoami',
                      'cat stack.json',
                      'ls projects/',
                      'git log --exp',
                      'clear',
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => runTerminalCommand(preset)}
                      className="cursor-pointer border border-line bg-muted-paper px-2 py-1 text-[11px] font-medium text-ink-soft retro-transition transition-colors hover:border-ink hover:text-ink"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </RetroWindow>
          </div>
        </section>

        {/* Info Cards Section */}
        <section id="info" className="gsap-reveal-group mt-16 scroll-mt-24 sm:mt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-ink-soft">~/info-cards</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Info Cards
              </h2>
            </div>
            <RetroBadge>3 MODULES</RetroBadge>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {INFO_CARDS.map((card, idx) => (
              <div key={card.id} className="gsap-reveal-item">
                <RetroWindow
                  title={card.windowTitle}
                  tag={card.badge}
                  invertedHeader={idx === 0}
                  className="flex h-full flex-col"
                >
                  <h3 className="font-display text-base font-bold tracking-tight sm:text-lg">
                    {card.heading}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                    {card.summary}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-line pt-3.5">
                    {card.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 font-mono text-xs leading-relaxed text-ink"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-ink"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </RetroWindow>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Links Directory */}
        <section id="links" className="gsap-reveal-group mt-14 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-ink-soft">~/links</p>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">
                Links &amp; Channels
              </h2>
            </div>
            <span className="font-mono text-xs text-ink-soft">
              MOUNTED_ENDPOINTS
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_LINKS.map((link) => {
              const isMail = link.url.startsWith('mailto:');
              const isDiscord = link.id === 'discord';
              if (isDiscord) {
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(link.handle);
                        playRetroCue('confirm', bgmStatus === 'playing');
                        showToast(`Copied Discord: ${link.handle}`);
                      } catch {
                        window.open(link.url, '_blank', 'noreferrer');
                      }
                    }}
                    className="gsap-reveal-item group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  >
                    <RetroCard interactive className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center border-2 border-ink/80 bg-muted-paper text-ink retro-transition transition-colors group-hover:bg-ink group-hover:text-paper">
                          {renderLinkIcon(link.category, link.id)}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-ink-soft group-hover:text-ink">
                          COPY
                        </span>
                      </div>
                      <p className="mt-3.5 font-display text-sm font-bold tracking-tight">
                        {link.label}
                      </p>
                      <p className="mt-1 truncate font-mono text-xs text-ink-soft">
                        {link.handle}
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-ink-soft/75">
                        {link.mountPath}
                      </p>
                    </RetroCard>
                  </button>
                );
              }
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noreferrer noopener'}
                  className="gsap-reveal-item group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <RetroCard interactive className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center border-2 border-ink/80 bg-muted-paper text-ink retro-transition transition-colors group-hover:bg-ink group-hover:text-paper">
                        {renderLinkIcon(link.category, link.id)}
                      </span>
                      <ArrowUpRightIcon
                        size={18}
                        className="text-ink-soft retro-transition transition-[transform,color] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                      />
                    </div>
                    <p className="mt-3.5 font-display text-sm font-bold tracking-tight">
                      {link.label}
                    </p>
                    <p className="mt-1 truncate font-mono text-xs text-ink-soft">
                      {link.handle}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-ink-soft/75">
                      {link.mountPath}
                    </p>
                  </RetroCard>
                </a>
              );
            })}
          </div>
        </section>

        {/* Work Experience Timeline */}
        <section id="experience" className="mt-16 scroll-mt-24 sm:mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-ink-soft">~/work-log</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Work Experience Timeline
                </h2>
                <RetroBadge>
                  {filteredExperience.length}{' '}
                  {filteredExperience.length === 1 ? 'COMMIT' : 'COMMITS'}
                </RetroBadge>
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter experience by track"
              className="inline-flex border-2 border-ink/80 bg-card retro-shadow-sm"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'infrastructure', label: 'Infrastructure' },
                  { id: 'development', label: 'Development' },
                  { id: 'security', label: 'Security' },
                ] as const
              ).map((tab) => {
                const active = trackFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] cursor-pointer border-r-2 border-ink/80 px-3.5 py-1.5 font-mono text-xs font-bold last:border-r-0 retro-transition transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
                      active
                        ? 'bg-ink text-paper'
                        : 'bg-card text-ink-soft hover:bg-muted-paper hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="gsap-timeline-track relative ml-3 pl-7 sm:ml-4 sm:pl-9">
            <span
              className="absolute bottom-0 left-0 top-0 w-0.5 bg-line/40"
              aria-hidden="true"
            />
            <span
              className="gsap-timeline-spine absolute bottom-0 left-0 top-0 w-0.5 bg-accent/80"
              aria-hidden="true"
            />
            <div className="space-y-8">
              {filteredExperience.map((item, idx) => {
                const isExpanded = expandedRoles[item.id] ?? true;
                return (
                  <article
                    key={item.id}
                    className="gsap-timeline-card relative"
                  >
                    {/* Timeline Node */}
                    <span
                      className="gsap-timeline-node absolute -left-[35px] top-6 z-10 flex h-4 w-4 items-center justify-center border-2 border-ink bg-paper sm:-left-[43px]"
                      aria-hidden="true"
                    />

                    <RetroCard className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <RetroBadge inverted={idx === 0}>
                              {item.period}
                            </RetroBadge>
                            <span className="font-mono text-xs text-ink-soft">
                              commit {item.commitHash}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-lg font-bold tracking-tight sm:text-xl">
                            {item.role}
                          </h3>
                          <p className="mt-0.5 font-mono text-sm font-bold text-ink-soft">
                            @ {item.company}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="border border-line bg-muted-paper px-2 py-1 font-mono text-[11px] font-bold uppercase text-ink-soft">
                            {item.tracks.join(' / ')}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleRoleDetails(item.id)}
                            aria-expanded={isExpanded}
                            className="min-h-[32px] cursor-pointer border border-ink/80 bg-card px-2.5 py-1 font-mono text-[11px] font-bold text-ink retro-transition transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-ink"
                          >
                            {isExpanded ? 'HIDE LOG' : 'SHOW LOG'}
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-ink-soft sm:text-sm">
                        {item.summary}
                      </p>

                      {isExpanded ? (
                        <>
                          <ul className="mt-4 space-y-2 border-t border-dashed border-line pt-3.5">
                            {item.highlights.map((highlight) => (
                              <li
                                key={highlight}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-ink sm:text-sm"
                              >
                                <span
                                  className="mt-2 h-1.5 w-1.5 shrink-0 bg-ink"
                                  aria-hidden="true"
                                />
                                <span>{highlight}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {item.stack.map((tech) => (
                              <span
                                key={tech}
                                className="border border-line bg-muted-paper px-2 py-0.5 font-mono text-xs font-medium text-ink"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </RetroCard>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Selected Projects */}
        <section
          id="projects"
          className="gsap-reveal-group mt-16 scroll-mt-24 sm:mt-20"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-ink-soft">~/projects</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Selected Projects
              </h2>
            </div>
            <RetroBadge>SHIPPED</RetroBadge>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {FEATURED_PROJECTS.map((project) => (
              <div key={project.id} className="gsap-reveal-item">
                <RetroCard
                  interactive
                  className="flex h-full flex-col justify-between p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-ink-soft">
                        <CodeIcon size={15} />
                        {project.year}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="border border-line bg-muted-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold tracking-tight sm:text-xl">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                    <RetroButton
                      href={project.liveUrl}
                      variant="primary"
                      external
                      className="min-h-[36px] px-3.5 py-1.5 text-xs"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRightIcon size={14} />
                    </RetroButton>
                    <RetroButton
                      href={project.repoUrl}
                      variant="secondary"
                      external
                      className="min-h-[36px] px-3.5 py-1.5 text-xs"
                    >
                      <GitHubIcon size={14} />
                      <span>Source</span>
                    </RetroButton>
                  </div>
                </RetroCard>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Retro Toast Notification */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-enter fixed bottom-5 right-5 z-50 flex items-center gap-3 border-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold text-paper retro-shadow"
        >
          <CheckIcon size={15} />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="ml-1 cursor-pointer border border-paper bg-paper px-1.5 py-0.5 text-[10px] font-bold text-ink-soft"
          >
            ESC
          </button>
        </div>
      ) : null}

      {/* Interactive Space Shader Footer */}
      <SpaceFooter
        soundEnabled={bgmStatus === 'playing'}
        onCopyEmail={handleCopyEmail}
      />

      {/* Subtle Viewport Edge Lens & Chromatic Aberration Rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          boxShadow:
            'inset 2px 0 14px rgba(235, 94, 52, 0.08), inset -2px 0 14px rgba(96, 175, 235, 0.07), inset 0 0 48px rgba(11, 10, 9, 0.55)',
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 68%, rgba(11, 10, 9, 0.32) 100%)',
        }}
      />
    </div>
  );
}

export default App;
