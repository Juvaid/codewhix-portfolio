import { useEffect, useRef, useState } from 'react';
import { ImageDithering, LensDistortion } from '@paper-design/shaders-react';

export function DitherCanvas() {
  const [visible, setVisible] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setVisible(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const state = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      state.tx = e.clientX / Math.max(window.innerWidth, 1);
      state.ty = e.clientY / Math.max(window.innerHeight, 1);
    };

    const tick = () => {
      state.x += (state.tx - state.x) * 0.06;
      state.y += (state.ty - state.y) * 0.06;

      if (layerRef.current) {
        const dx = (state.x - 0.5) * -18;
        const dy = (state.y - 0.5) * -14;
        layerRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(1.04)`;
      }

      if (glowRef.current) {
        const gx = (state.x * 100).toFixed(2);
        const gy = (state.y * 100).toFixed(2);
        glowRef.current.style.background = `radial-gradient(420px circle at ${gx}% ${gy}%, rgba(242, 157, 82, 0.085) 0%, rgba(11, 10, 9, 0) 70%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={layerRef}
        className="h-full w-full will-change-transform"
        style={{ transform: 'translate3d(0px, 0px, 0) scale(1.04)' }}
      >
        <ImageDithering
          image="/blackhole.jpg"
          colorBack="#0B0A09"
          colorFront="#8A421A"
          colorHighlight="#F29D52"
          originalColors={true}
          type="8x8"
          size={2}
          colorSteps={5}
          fit="cover"
          style={{ width: '100%', height: '100%', opacity: 0.52 }}
        />

        {/* Subtle edge chromatic aberration & slight fisheye bulge */}
        <LensDistortion
          image="/blackhole.jpg"
          spread={0.14}
          perspective={1}
          dispersion={1}
          dispersionShift={1}
          focusCenter={0.82}
          lensBulge={0.22}
          count={6}
          fit="cover"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0.24,
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* Cursor-proximity warm glow */}
      <div ref={glowRef} className="absolute inset-0" />

      {/* Subtle warm radial vignette so foreground typography stays crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 65% 38%, rgba(11,10,9,0.12) 0%, rgba(11,10,9,0.72) 70%, rgba(11,10,9,0.92) 100%)',
        }}
      />
    </div>
  );
}

export default DitherCanvas;
