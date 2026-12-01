import { useEffect, useRef } from 'react';
import { ambientSynth } from '../utils/music';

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
  uniform vec2 u_mouse;
  uniform float u_audio;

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

  float bayer4x4(vec2 pos) {
    int x = int(mod(pos.x, 4.0));
    int y = int(mod(pos.y, 4.0));
    int index = y * 4 + x;
    if (index == 0) return 0.0 / 16.0;
    if (index == 1) return 8.0 / 16.0;
    if (index == 2) return 2.0 / 16.0;
    if (index == 3) return 10.0 / 16.0;
    if (index == 4) return 12.0 / 16.0;
    if (index == 5) return 4.0 / 16.0;
    if (index == 6) return 14.0 / 16.0;
    if (index == 7) return 6.0 / 16.0;
    if (index == 8) return 3.0 / 16.0;
    if (index == 9) return 11.0 / 16.0;
    if (index == 10) return 1.0 / 16.0;
    if (index == 11) return 9.0 / 16.0;
    if (index == 12) return 15.0 / 16.0;
    if (index == 13) return 7.0 / 16.0;
    if (index == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Subtle parallax center for the black hole (upper-center-right)
    vec2 center = vec2(0.58, 0.62) + (u_mouse - 0.5) * 0.04;
    vec2 p = vec2((uv.x - center.x) * aspect, uv.y - center.y);

    float r = length(p);
    float angle = atan(p.y, p.x);

    // Tilted accretion disk coordinates
    float tilt = -0.32;
    mat2 rot = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt));
    vec2 dp = rot * p;
    dp.y *= 3.1; // foreshortened disk ellipse
    float diskR = length(dp);

    float t = u_time * 0.25;
    float swirl = noise(vec2(diskR * 9.0 - t * 1.4, angle * 3.0 + t * 0.8));
    float outerSwirl = noise(vec2(r * 6.0 - t * 0.6, angle * 2.0 - t * 0.4));

    // Photon ring around event horizon
    float horizon = 0.145;
    float ring = exp(-pow((r - horizon) * 26.0, 2.0)) * 0.95;

    // Accretion disk glow
    float diskBand = exp(-pow((diskR - 0.25) * 7.5, 2.0)) * (0.55 + 0.45 * swirl);
    // Gravitational lensing halo above/below horizon
    float halo = exp(-pow((r - 0.21) * 9.0, 2.0)) * (0.35 + 0.3 * outerSwirl);

    // Event horizon core mask (pure dark void inside)
    float voidMask = smoothstep(horizon - 0.018, horizon + 0.012, r);

    float rawGlow = (ring + diskBand + halo + u_audio * 0.15) * voidMask;
    float lum = clamp(rawGlow * 0.72, 0.0, 1.0);

    // 3px retro Bayer 4x4 dither quantization
    vec2 ditherCoord = floor(gl_FragCoord.xy / 3.0);
    float threshold = bayer4x4(ditherCoord);

    // Multi-level warm dither: ember copper -> warm peach highlight
    float midBit = step(threshold, lum);
    float hiBit = step(threshold, max(0.0, lum - 0.36) * 1.5);

    vec3 bg = vec3(0.043, 0.039, 0.035);       // #0B0A09 warm obsidian
    vec3 ember = vec3(0.42, 0.19, 0.08);       // subtle warm copper glow
    vec3 highlight = vec3(0.88, 0.52, 0.26);   // warm accretion highlight

    vec3 color = mix(bg, ember, midBit * 0.38);
    color = mix(color, highlight, hiBit * 0.34);

    gl_FragColor = vec4(color, 1.0);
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

export function DitherCanvas() {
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
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const audioLoc = gl.getUniformLocation(program, 'u_audio');

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const handlePointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - start) / 1000);
      gl.uniform2f(mouseLoc, mouse.x, mouse.y);
      gl.uniform1f(audioLoc, ambientSynth.getEnergy());
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
