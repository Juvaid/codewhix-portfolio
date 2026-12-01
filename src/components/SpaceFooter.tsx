import { useEffect, useState } from 'react';
import { Dithering } from '@paper-design/shaders-react';
import { ArrowUpRightIcon, TerminalIcon } from './Icons';
import { RetroButton } from './RetroUI';
import { PORTFOLIO_PROFILE } from '../data/portfolio';
import { playRetroCue } from '../utils/sound';

const TRANSMISSIONS = [
  'transmitting from orbit...',
  '8x8 bayer // warm event horizon',
  'craft over noise. always.',
  'ready for 2027 builds & collabs',
];

interface SpaceFooterProps {
  soundEnabled: boolean;
  onCopyEmail: () => void;
}

export function SpaceFooter({ soundEnabled, onCopyEmail }: SpaceFooterProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(TRANSMISSIONS[0].length);
  const [pingCount, setPingCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const current = TRANSMISSIONS[phraseIdx];
    if (reducedMotion) {
      setTypedChars(current.length);
      return;
    }

    setTypedChars(0);
    let charTimer: number | null = null;
    let nextTimer: number | null = null;

    charTimer = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= current.length) {
          if (charTimer !== null) window.clearInterval(charTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 38);

    nextTimer = window.setTimeout(() => {
      setPhraseIdx((prev) => (prev + 1) % TRANSMISSIONS.length);
    }, 4200);

    return () => {
      if (charTimer !== null) window.clearInterval(charTimer);
      if (nextTimer !== null) window.clearTimeout(nextTimer);
    };
  }, [phraseIdx, reducedMotion]);

  const handleCycleTransmission = () => {
    setPhraseIdx((prev) => (prev + 1) % TRANSMISSIONS.length);
    setPingCount((c) => c + 1);
    playRetroCue('confirm', soundEnabled);
  };

  const activeText = TRANSMISSIONS[phraseIdx].slice(0, typedChars);

  return (
    <footer className="relative z-10 mt-20 overflow-hidden border-t-2 border-ink/80 bg-card">
      {/* Layered Paper Design Warp Dither Shaders: Copper Midtones + Bright Warm Highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div className="absolute inset-0 opacity-45">
          <Dithering
            colorBack="#0B0A09"
            colorFront="#8A3E18"
            shape="warp"
            type="8x8"
            size={2}
            speed={reducedMotion ? 0 : 0.35}
            scale={1.1}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <div className="absolute inset-0 opacity-35">
          <Dithering
            colorBack="#00000000"
            colorFront="#F5CFA0"
            shape="warp"
            type="8x8"
            size={2}
            speed={reducedMotion ? 0 : 0.45}
            scale={0.78}
            rotation={42}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(11,10,9,0.72) 0%, rgba(11,10,9,0.28) 55%, rgba(11,10,9,0.68) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          {/* Left: Identity & Playful Telemetry */}
          <div className="md:col-span-6">
            <div className="inline-flex items-center gap-2 border border-line bg-paper/85 px-2.5 py-1 font-mono text-[11px] text-ink-soft">
              <span
                className="animate-cursor h-2 w-2 bg-accent"
                aria-hidden="true"
              />
              <span>EOF // {PORTFOLIO_PROFILE.tty}</span>
            </div>

            <p className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {PORTFOLIO_PROFILE.handle}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-ink/90 drop-shadow-[0_1px_2px_rgba(11,10,9,0.9)] sm:text-sm">
              End of transmission. Reach out for product engineering, design systems, or experimental web interfaces.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <RetroButton
                onClick={onCopyEmail}
                variant="primary"
                className="min-h-[38px] px-3.5 py-1.5 text-xs"
              >
                <span>{PORTFOLIO_PROFILE.email}</span>
                <ArrowUpRightIcon size={14} />
              </RetroButton>
              <button
                type="button"
                onClick={handleCycleTransmission}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border-2 border-line bg-paper/85 px-3.5 py-1.5 font-mono text-xs font-bold text-ink retro-transition transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ink"
              >
                <TerminalIcon size={14} />
                <span>PING SIGNAL{pingCount > 0 ? ` (${pingCount})` : ''}</span>
              </button>
            </div>
          </div>

          {/* Right: Playful Typing Text & Back-to-Top */}
          <div className="flex flex-col items-start justify-end gap-4 md:col-span-6 md:items-end md:text-right">
            <button
              type="button"
              onClick={handleCycleTransmission}
              title="Click to cycle transmission"
              className="w-full max-w-md cursor-pointer border border-line bg-paper/85 px-4 py-3 text-left font-mono text-xs retro-shadow-sm retro-transition transition-colors hover:border-accent md:text-right focus-visible:outline-2 focus-visible:outline-ink"
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                LIVE_TRANSMISSION [{phraseIdx + 1}/{TRANSMISSIONS.length}]
              </span>
              <span className="mt-1.5 block font-bold text-ink">
                <span className="text-accent">&gt; </span>
                {activeText}
                <span
                  className="animate-cursor ml-0.5 inline-block h-3.5 w-1.5 bg-accent align-middle"
                  aria-hidden="true"
                />
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-ink-soft">
              <a href="#info" className="hover:text-ink">
                ./info
              </a>
              <a href="#links" className="hover:text-ink">
                ./links
              </a>
              <a href="#experience" className="hover:text-ink">
                ./timeline
              </a>
              <a href="#projects" className="hover:text-ink">
                ./projects
              </a>
              <RetroButton
                href="#top"
                variant="secondary"
                className="min-h-[34px] px-3 py-1 text-xs"
              >
                cd ~
              </RetroButton>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
