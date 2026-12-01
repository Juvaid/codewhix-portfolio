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
      'code_whix :: Hosting Specialist & Cybersecurity Student',
      'focus: Cloud Hosting, Game Servers, Web Apps & Security Tooling',
    ],
  },
];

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
  const [hideStickyDock, setHideStickyDock] = useState(false);
  const [showMobileTerminal, setShowMobileTerminal] = useState(false);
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

  // Auto-hide center-bottom sticky dock when scrolled to the footer
  useEffect(() => {
    const checkScrollBottom = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      setHideStickyDock(docHeight - scrollBottom < 180);
    };
    checkScrollBottom();
    window.addEventListener('scroll', checkScrollBottom, { passive: true });
    window.addEventListener('resize', checkScrollBottom, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScrollBottom);
      window.removeEventListener('resize', checkScrollBottom);
    };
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

  // GSAP clip-path wipe & on-scroll staggered animations (zero JS re-renders)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-wipe', {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.36,
        ease: 'power2.out',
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
        'code_whix :: Hosting Specialist & Cybersecurity Student',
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
    <div
      ref={rootRef}
      id="top"
      data-designed-by="Juvaid"
      className="relative min-h-screen text-ink"
    >
      {/* Black Hole 8x8 Bayer Dither Background (client-only WebGL chunk) */}
      {isClient ? (
        <Suspense fallback={null}>
          <DitherCanvas />
        </Suspense>
      ) : null}

      {/* Floating Sticky Controls (Center-bottom dock, auto-hides near footer) */}
      <div
        className={`fixed bottom-4 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1 border-2 border-ink/80 bg-card/90 p-1 retro-shadow-sm backdrop-blur-xs retro-transition transition-[opacity,transform] ${
          hideStickyDock
            ? 'pointer-events-none translate-y-4 opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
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

        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label="Copy email address"
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-line bg-muted-paper px-2.5 font-mono text-xs font-bold text-ink retro-transition transition-colors hover:border-ink hover:bg-ink hover:text-paper sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {copiedEmail ? (
            <>
              <CheckIcon size={15} />
              <span className="hidden sm:inline">Copied</span>
            </>
          ) : (
            <>
              <MailIcon size={15} />
              <span className="hidden sm:inline">Contact</span>
            </>
          )}
        </button>
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6 sm:pb-16 sm:pt-24 lg:pt-28">
        {/* Hero Section */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            <h1 className="gsap-hero-wipe font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {PORTFOLIO_PROFILE.handle}
            </h1>
            <p className="gsap-hero-item mt-3.5 font-mono text-sm font-bold text-ink sm:text-base">
              <span className="text-accent">&gt;</span> {PORTFOLIO_PROFILE.role}
            </p>

            <p className="gsap-hero-item mt-5 max-w-xl text-sm leading-relaxed text-ink/90 drop-shadow-[0_1px_3px_rgba(11,10,9,0.95)] sm:text-base">
              {PORTFOLIO_PROFILE.bio}
            </p>

            <div className="gsap-hero-item mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
              <RetroButton
                href="#experience"
                variant="primary"
                className="min-h-[44px] flex-1 sm:flex-none"
              >
                <GitBranchIcon size={16} />
                <span>git log --exp</span>
              </RetroButton>
              <RetroButton
                href={QUICK_LINKS[1].url}
                variant="secondary"
                external
                className="min-h-[44px] flex-1 sm:flex-none"
              >
                <GitHubIcon size={16} />
                <span>GitHub</span>
                <ArrowUpRightIcon size={15} />
              </RetroButton>
            </div>

            <div className="mt-4 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  setShowMobileTerminal((prev) => !prev);
                  playRetroCue('toggle', bgmStatus === 'playing');
                }}
                aria-expanded={showMobileTerminal}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-line bg-card/85 px-3 py-1.5 font-mono text-xs font-bold text-ink-soft retro-transition transition-colors hover:border-ink hover:text-ink"
              >
                <TerminalIcon size={14} />
                <span>
                  {showMobileTerminal ? 'HIDE TERMINAL' : 'OPEN TTY1_SHELL.SH'}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Terminal Shell in Hero (hidden on mobile by default) */}
          <div
            className={`gsap-hero-window lg:col-span-5 lg:block ${
              showMobileTerminal ? 'block' : 'hidden'
            }`}
          >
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
        <section id="info" className="gsap-reveal-group mt-12 scroll-mt-16 sm:mt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-ink-soft">~/info-cards</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Info Cards
              </h2>
            </div>
            <RetroBadge>3 MODULES</RetroBadge>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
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
        <section id="links" className="gsap-reveal-group mt-12 scroll-mt-16 sm:mt-14">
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

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
        <section id="experience" className="mt-12 scroll-mt-16 sm:mt-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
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
              className="inline-flex flex-wrap border-2 border-ink/80 bg-card retro-shadow-sm"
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
                    className={`min-h-[40px] cursor-pointer border-r border-ink/80 px-2.5 py-1.5 font-mono text-[11px] font-bold last:border-r-0 sm:border-r-2 sm:px-3.5 sm:text-xs retro-transition transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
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
          className="animate-toast-enter fixed bottom-18 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap border-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold text-paper retro-shadow sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0"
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
