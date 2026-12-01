import { Dithering, ImageDithering } from '@paper-design/shaders-react';

export type DitherMode = 'bh_4x4' | 'bh_8x8' | 'swirl' | 'sphere' | 'off';

interface DitherCanvasProps {
  mode: DitherMode;
}

export function DitherCanvas({ mode }: DitherCanvasProps) {
  if (mode === 'off') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {mode === 'bh_4x4' ? (
        <ImageDithering
          image="/blackhole.jpg"
          colorBack="#0B0A09"
          colorFront="#8A421A"
          colorHighlight="#F29D52"
          originalColors={false}
          type="4x4"
          size={3}
          colorSteps={3}
          fit="cover"
          style={{ width: '100%', height: '100%', opacity: 0.48 }}
        />
      ) : mode === 'bh_8x8' ? (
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
      ) : mode === 'swirl' ? (
        <Dithering
          colorBack="#0B0A09"
          colorFront="#C96A2E"
          shape="swirl"
          type="4x4"
          size={3}
          speed={0.45}
          scale={0.9}
          style={{ width: '100%', height: '100%', opacity: 0.34 }}
        />
      ) : (
        <Dithering
          colorBack="#0B0A09"
          colorFront="#C96A2E"
          shape="sphere"
          type="4x4"
          size={3}
          speed={0.4}
          scale={0.85}
          style={{ width: '100%', height: '100%', opacity: 0.34 }}
        />
      )}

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
