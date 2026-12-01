import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  GlobeIcon,
  LinkedInIcon,
  MailIcon,
  TerminalIcon,
} from './components/Icons';
import {
  RetroBadge,
  RetroButton,
  RetroCard,
  RetroWindow,
} from './components/RetroUI';
import {
  INFO_CARDS,
  PORTFOLIO_PROFILE,
  QUICK_LINKS,
  WORK_EXPERIENCE,
  type SocialLink,
} from './data/portfolio';
import { ambientSynth } from './utils/music';
import { playRetroCue } from './utils/sound';

gsap.registerPlugin(ScrollTrigger);

type TrackFilter = 'all' | 'engineering' | 'design';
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
      'codewhix :: Product Engineer & Interface Architect',
      'focus: React 19, TypeScript, monochrome & terminal UI',
    ],
  },
];

function formatUptime(seconds: number): string {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

function renderLinkIcon(category: SocialLink['category'], id: string) {
  if (id === 'github') return <GitHubIcon size={18} />;
  if (id === 'linkedin') return <LinkedInIcon size={18} />;
  if (category === 'contact') return <MailIcon size={18} />;
  if (category === 'writing') return <TerminalIcon size={18} />;
  return <GlobeIcon size={18} />;
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [bgmStatus, setBgmStatus] = useState<BgmStatus>('off');
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({
    'exp-1': true,
    'exp-2': true,
    'exp-3': true,
  });
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLog, setTerminalLog] = useState<TerminalEntry[]>(
    INITIAL_TERMINAL_LOG,
  );

  // Live session uptime counter in top terminal strip
  useEffect(() => {
    const timer = window.setInterval(() => {
      setUptimeSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Attempt ambient terminal music on load; if autoplay is blocked, unlock on first gesture
  useEffect(() => {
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

    const handleFirstGesture = async () => {
      if (unlocked) return;
      const state = await ambientSynth.start();
      if (!active) return;
      if (state === 'playing') {
        unlocked = true;
        setBgmStatus('playing');
      }
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      active = false;
      ambientSynth.stop();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // GSAP entrance & scroll-triggered reveals (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-item', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gsap-hero-window', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-reveal-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-reveal-item');
        if (items.length === 0) return;
        gsap.from(items, {
          y: 20,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopiedEmail(true);
      playRetroCue('confirm', sfxEnabled);
      showToast(`Copied ${PORTFOLIO_PROFILE.email}`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  const handleToggleBgm = async () => {
    if (bgmStatus === 'playing') {
      ambientSynth.stop();
      setBgmStatus('off');
      playRetroCue('toggle', sfxEnabled);
    } else {
      const state = await ambientSynth.start();
      setBgmStatus(state === 'playing' ? 'playing' : 'armed');
      playRetroCue('confirm', sfxEnabled);
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    if (next) {
      playRetroCue('confirm', true);
    }
  };

  const handleFilterChange = (next: TrackFilter) => {
    setTrackFilter(next);
    playRetroCue('toggle', sfxEnabled);
  };

  const toggleRoleDetails = (id: string) => {
    setExpandedRoles((prev) => ({ ...prev, [id]: !prev[id] }));
    playRetroCue('toggle', sfxEnabled);
  };

  const runTerminalCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setTerminalLog([]);
      playRetroCue('toggle', sfxEnabled);
      return;
    }

    let lines: string[];
    if (cmd === 'help') {
      lines = [
        'cmds: whoami | ls links/ | cat stack.json | git log --exp | music on/off | clear',
      ];
    } else if (cmd === 'whoami') {
      lines = [
        `${PORTFOLIO_PROFILE.handle} :: ${PORTFOLIO_PROFILE.role}`,
        `location: ${PORTFOLIO_PROFILE.location} | ${PORTFOLIO_PROFILE.availability}`,
      ];
    } else if (cmd === 'ls links/' || cmd === 'links') {
      lines = QUICK_LINKS.map((l) => `${l.mountPath} -> ${l.handle}`);
      document.getElementById('links')?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'cat stack.json' || cmd === 'stack' || cmd === 'skills') {
      lines = INFO_CARDS[0].items.map((item) => `  + ${item}`);
      document.getElementById('info')?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'git log --exp' || cmd === 'exp') {
      lines = WORK_EXPERIENCE.map(
        (e) => `${e.commitHash} (${e.period}) ${e.role} @ ${e.company}`,
      );
      document
        .getElementById('experience')
        ?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd === 'music on' || cmd === 'bgm on') {
      void ambientSynth.start().then((state) => {
        setBgmStatus(state === 'playing' ? 'playing' : 'armed');
      });
      lines = ['audio: ambient terminal synth enabled'];
    } else if (cmd === 'music off' || cmd === 'bgm off') {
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
    playRetroCue('confirm', sfxEnabled);
  };

  const handleTerminalSubmit = (e: FormEvent) => {
    e.preventDefault();
    runTerminalCommand(terminalInput);
    setTerminalInput('');
  };

  const filteredExperience =
    trackFilter === 'all'
      ? WORK_EXPERIENCE
      : WORK_EXPERIENCE.filter((item) => item.track === trackFilter);

  return (
    <div ref={rootRef} id="top" className="min-h-screen text-ink">
      {/* Top Terminal Status Strip */}
      <div className="border-b border-line bg-muted-paper px-4 py-1.5 font-mono text-[11px] text-ink-soft">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <span>
            {PORTFOLIO_PROFILE.tty} :: UPTIME {formatUptime(uptimeSeconds)}
          </span>
          <span className="hidden sm:inline">
            UTF-8 | MONOCHROME_WORKSTATION | GSAP_ENGINE
          </span>
        </div>
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b-2 border-ink/80 bg-paper/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center border-2 border-ink bg-ink text-xs font-bold text-paper retro-shadow-sm">
              {PORTFOLIO_PROFILE.monogram}
            </span>
            <span>{PORTFOLIO_PROFILE.handle}</span>
            <span
              className="animate-cursor inline-block h-4 w-2 bg-ink"
              aria-hidden="true"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 font-mono text-xs font-bold uppercase tracking-wider text-ink-soft md:flex"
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
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleBgm}
              aria-pressed={bgmStatus === 'playing'}
              aria-label="Toggle ambient terminal background music"
              className={`min-h-[40px] cursor-pointer border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold retro-transition transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                bgmStatus === 'playing'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-card text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              BGM:{bgmStatus === 'playing' ? 'ON' : bgmStatus === 'armed' ? 'READY' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label="Toggle subtle retro UI sound effects"
              className={`hidden min-h-[40px] cursor-pointer border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold retro-transition transition-colors sm:inline-flex sm:items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                sfxEnabled
                  ? 'border-ink bg-muted-paper text-ink'
                  : 'border-line bg-card text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              SFX:{sfxEnabled ? 'ON' : 'OFF'}
            </button>

            <RetroButton
              onClick={handleCopyEmail}
              variant="primary"
              className="px-3 py-1.5 text-xs sm:px-4 sm:py-2"
            >
              {copiedEmail ? (
                <>
                  <CheckIcon size={15} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <MailIcon size={15} />
                  <span>Contact</span>
                </>
              )}
            </RetroButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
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
              <RetroBadge>{PORTFOLIO_PROFILE.location}</RetroBadge>
            </div>

            <h1 className="gsap-hero-item font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {PORTFOLIO_PROFILE.handle}
            </h1>
            <p className="gsap-hero-item mt-3 font-mono text-sm font-bold text-ink sm:text-base">
              &gt; {PORTFOLIO_PROFILE.role}
            </p>

            <p className="gsap-hero-item mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
              {PORTFOLIO_PROFILE.bio}
            </p>

            <div className="gsap-hero-item mt-7 flex flex-wrap items-center gap-3.5">
              <RetroButton href="#experience" variant="primary">
                <BriefcaseIcon size={16} />
                <span>git log --exp</span>
              </RetroButton>
              <RetroButton
                href={QUICK_LINKS[0].url}
                variant="secondary"
                external
              >
                <GitHubIcon size={16} />
                <span>GitHub</span>
                <ArrowUpRightIcon size={15} />
              </RetroButton>
              <RetroButton onClick={handleCopyEmail} variant="secondary">
                {copiedEmail ? (
                  <>
                    <CheckIcon size={15} />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <CopyIcon size={15} />
                    <span>{PORTFOLIO_PROFILE.email}</span>
                  </>
                )}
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
                      'ls links/',
                      'cat stack.json',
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
              <p className="mt-1.5 text-sm text-ink-soft">
                Core stack, design engineering focus, and active workbench topics.
              </p>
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
        <section
          id="experience"
          className="gsap-reveal-group mt-16 scroll-mt-24 sm:mt-20"
        >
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
              <p className="mt-1.5 text-sm text-ink-soft">
                Chronological git-style log of shipped products and engineering roles.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter experience by track"
              className="inline-flex border-2 border-ink/80 bg-card retro-shadow-sm"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'engineering', label: 'Engineering' },
                  { id: 'design', label: 'Design' },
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

          <div className="relative ml-3 border-l-2 border-line pl-7 sm:ml-4 sm:pl-9">
            <div className="space-y-8">
              {filteredExperience.map((item, idx) => {
                const isExpanded = expandedRoles[item.id] ?? true;
                return (
                  <article
                    key={item.id}
                    className="gsap-reveal-item relative"
                  >
                    {/* Timeline Node */}
                    <span
                      className={`absolute -left-[37px] top-6 flex h-4 w-4 items-center justify-center border-2 border-ink sm:-left-[45px] ${
                        idx === 0 ? 'bg-ink' : 'bg-paper'
                      }`}
                      aria-hidden="true"
                    />

                    <RetroCard className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <RetroBadge inverted={idx === 0}>
                              {item.period}
                            </RetroBadge>
                            <RetroBadge>{item.location}</RetroBadge>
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
                            {item.track}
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

      {/* Retro Footer */}
      <footer className="mt-16 border-t-2 border-ink/80 bg-muted-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-display text-sm font-bold">
              {PORTFOLIO_PROFILE.handle} ({PORTFOLIO_PROFILE.tty})
            </p>
            <p className="mt-1 font-mono text-xs text-ink-soft">
              Monochrome terminal portfolio with GSAP motion &amp; Web Audio synth.
            </p>
          </div>
          <RetroButton
            href="#top"
            variant="secondary"
            className="px-3 py-1.5 text-xs"
          >
            cd ~
          </RetroButton>
        </div>
      </footer>
    </div>
  );
}

export default App;
