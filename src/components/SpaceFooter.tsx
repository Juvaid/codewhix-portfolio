import { useEffect, useRef, useState } from 'react';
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

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float bayer8x8(vec2 pos) {
    int x = int(mod(pos.x, 8.0));
    int y = int(mod(pos.y, 8.0));
    // Recursive 8x8 Bayer via 4x4 + 2x2
    float b4 = 0.0;
    int x4 = x / 2;
    int y4 = y / 2;
    int i4 = y4 * 4 + x4;
    if (i4 == 0) b4 = 0.0;
    else if (i4 == 1) b4 = 8.0;
    else if (i4 == 2) b4 = 2.0;
    else if (i4 == 3) b4 = 10.0;
    else if (i4 == 4) b4 = 12.0;
    else if (i4 == 5) b4 = 4.0;
    else if (i4 == 6) b4 = 14.0;
    else if (i4 == 7) b4 = 6.0;
    else if (i4 == 8) b4 = 3.0;
    else if (i4 == 9) b4 = 11.0;
    else if (i4 == 10) b4 = 1.0;
    else if (i4 == 11) b4 = 9.0;
    else if (i4 == 12) b4 = 15.0;
    else if (i4 == 13) b4 = 7.0;
    else if (i4 == 14) b4 = 13.0;
    else b4 = 5.0;

    int x2 = int(mod(float(x), 2.0));
    int y2 = int(mod(float(y), 2.0));
    int i2 = y2 * 2 + x2;
    float b2 = (i2 == 0) ? 0.0 : (i2 == 1) ? 2.0 : (i2 == 2) ? 3.0 : 1.0;

    return (b4 * 4.0 + b2) / 64.0;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect * 1.4, uv.y * 1.8);

    float t = u_time * 0.16;
    // Domain-warped cosmic turbulence for high-contrast light/dark pockets
    vec2 warp = vec2(
      noise(p + vec2(t, -t * 0.5)),
      noise(p + vec2(-t * 0.6, t * 0.8) + 4.2)
    );
    float f = noise(p * 1.35 + warp * 1.75);
    float ridge = 1.0 - abs(noise(p * 2.2 - warp * 1.2) * 2.0 - 1.0);
    float lum = clamp(pow(f * 0.65 + ridge * 0.45, 1.45), 0.0, 1.0);

    // 2px crisp 8x8 Bayer cells
    float threshold = bayer8x8(floor(gl_FragCoord.xy / 2.0));

    // 4-stop contrasting palette: deep void -> dark rust -> warm copper -> bright peach
    vec3 c0 = vec3(0.043, 0.039, 0.035); // #0B0A09
    vec3 c1 = vec3(0.32, 0.13, 0.06);    // deep ember
    vec3 c2 = vec3(0.84, 0.44, 0.18);    // warm copper
    vec3 c3 = vec3(0.96, 0.84, 0.68);    // bright warm highlight

    float scaled = lum * 3.0;
    int band = int(floor(scaled));
    float frac = fract(scaled);
    float stepBit = step(threshold, frac);

    vec3 col = c0;
    if (band == 0) {
      col = mix(c0, c1, stepBit);
    } else if (band == 1) {
      col = mix(c1, c2, stepBit);
    } else if (band == 2) {
      col = mix(c2, c3, stepBit);
    } else {
      col = c3;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function FooterDitherBackdrop({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : 320;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const start = performance.now();
    const render = (now: number) => {
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full opacity-55"
    />
  );
}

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
      {/* Multi-Color 8x8 Bayer Cosmic Warp Shader Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <FooterDitherBackdrop reducedMotion={reducedMotion} />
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
