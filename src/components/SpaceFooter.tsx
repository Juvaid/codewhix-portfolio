import { useEffect, useState } from 'react';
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

  // Only animate typewriter when user interacts (pingCount > 0)
  useEffect(() => {
    const current = TRANSMISSIONS[phraseIdx];
    if (pingCount === 0 || reducedMotion) {
      setTypedChars(current.length);
      return;
    }

    setTypedChars(0);
    const charTimer = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= current.length) {
          window.clearInterval(charTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 32);

    return () => window.clearInterval(charTimer);
  }, [phraseIdx, pingCount, reducedMotion]);

  const handleCycleTransmission = () => {
    setPhraseIdx((prev) => (prev + 1) % TRANSMISSIONS.length);
    setPingCount((c) => c + 1);
    playRetroCue('confirm', soundEnabled);
  };

  const activeText = TRANSMISSIONS[phraseIdx].slice(0, typedChars);

  return (
    <footer className="relative z-10 mt-20 border-t-2 border-ink/80 bg-paper/75 backdrop-blur-xs">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          {/* Left: Identity & Action */}
          <div className="md:col-span-6">
            <p className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {PORTFOLIO_PROFILE.handle}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-ink/90 drop-shadow-[0_1px_2px_rgba(11,10,9,0.9)] sm:text-sm">
              End of transmission. Reach out for cloud hosting, web engineering, or security tooling.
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

          {/* Right: Interactive-Only Transmission Readout & Back-to-Top */}
          <div className="flex flex-col items-start justify-end gap-4 md:col-span-6 md:items-end md:text-right">
            <button
              type="button"
              onClick={handleCycleTransmission}
              title="Click to cycle transmission"
              className="w-full max-w-md cursor-pointer border border-line bg-paper/85 px-4 py-3 text-left font-mono text-xs retro-shadow-sm retro-transition transition-colors hover:border-accent md:text-right focus-visible:outline-2 focus-visible:outline-ink"
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                TRANSMISSION [{phraseIdx + 1}/{TRANSMISSIONS.length}]
              </span>
              <span className="mt-1.5 block font-bold text-ink">
                <span className="text-accent">&gt; </span>
                {activeText}
                {pingCount > 0 ? (
                  <span
                    className="animate-cursor ml-0.5 inline-block h-3.5 w-1.5 bg-accent align-middle"
                    aria-hidden="true"
                  />
                ) : null}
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
