import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { signals } from './signals';

const VERT = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// A machined lens: brushed steel bezel, smoked glass, a seven-blade aperture and an
// amber core that looks where the visitor is. Output is premultiplied alpha.
const FRAG = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec2 uGaze;
uniform float uOpen;
uniform float uEnergy;
uniform float uThink;
uniform float uRage;
uniform float uPx;

const float TAU = 6.2831853;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Apothem distance to a regular n-gon: the shape the aperture blades leave open.
float ngon(vec2 p, float n, float rot) {
  float a = atan(p.y, p.x) + rot;
  float s = TAU / n;
  return length(p) * cos(floor(0.5 + a / s) * s - a);
}

float band(float x, float c, float w) {
  float t = (x - c) / w;
  return exp(-t * t);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float edge = 1.0 - smoothstep(1.0 - uPx * 1.5, 1.0, r);
  if (edge <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float ang = atan(p.y, p.x);
  vec2 light = normalize(vec2(-0.55, 0.83));
  float facing = dot(p / max(r, 1e-4), light);

  // Bezel: a raised ring of brushed steel catching a key light from the upper left.
  float t = clamp((r - 0.83) / 0.17, 0.0, 1.0);
  float profile = sin(t * 3.14159);
  float brush = noise(vec2(ang * 60.0, r * 700.0)) * 0.6 + noise(vec2(ang * 9.0, r * 80.0)) * 0.4;
  vec3 steel = vec3(0.075, 0.09, 0.13) + brush * 0.045;
  steel += pow(facing * 0.5 + 0.5, 7.0) * profile * vec3(0.78, 0.82, 0.9) * 0.75;
  steel += pow(-facing * 0.5 + 0.5, 10.0) * profile * vec3(0.5, 0.62, 0.8) * 0.12;
  steel += vec3(0.99, 0.62, 0.1) * 0.22 * uEnergy * band(r, 0.845, 0.018) * (0.4 - facing * 0.6);
  steel *= 1.0 - 0.7 * band(r, 0.835, 0.007);
  steel *= 1.0 - 0.45 * band(r, 0.99, 0.012);

  // Smoked glass with the faint ghosts of inner lens elements.
  vec2 q = p - uGaze * 0.17;
  float d = length(q);
  float qa = atan(q.y, q.x);
  vec3 col = vec3(0.01, 0.013, 0.026);
  col += vec3(0.04, 0.1, 0.2) * smoothstep(0.83, 0.2, r) * 0.45;
  col += vec3(0.35, 0.5, 0.75) * 0.05 * band(r, 0.68, 0.01);
  col += vec3(0.35, 0.5, 0.75) * 0.03 * band(length(p - uGaze * 0.06), 0.5, 0.008);

  // Aperture.
  float apR = mix(0.015, 0.64, uOpen);
  float rot = 0.35 + uOpen * 0.9;
  float ap = ngon(q, 7.0, rot);
  float open = 1.0 - smoothstep(apR - uPx * 2.0, apR, ap);
  float sector = fract((qa + rot) / (TAU / 7.0) + d * 1.5);
  float blades = band(sector, 0.5, 0.025) * (1.0 - open) * smoothstep(0.83, 0.55, r);
  col += vec3(0.45, 0.52, 0.65) * blades * 0.07;
  col += vec3(0.05, 0.06, 0.09) * (1.0 - open) * smoothstep(0.83, 0.4, r) * (0.6 + 0.4 * facing);
  col += vec3(1.0, 0.72, 0.3) * 0.16 * band(ap, apR, 0.01) * uEnergy * (1.0 - smoothstep(0.5, 0.64, apR) * 0.6);

  // Core: white-hot centre, amber body, ember falloff, with slow fibrous striations.
  float fib = noise(vec2(qa * 7.0 + uTime * 0.15, d * 16.0 - uTime * 0.5));
  // Tighter than the aperture, so the glow sinks into black before the blades.
  // Rage swaps the amber body for the red the lens was always quoting.
  vec3 body = mix(vec3(1.0, 0.7, 0.16), vec3(1.0, 0.16, 0.06), uRage);
  vec3 ember = mix(vec3(0.88, 0.36, 0.03), vec3(0.75, 0.04, 0.02), uRage);
  vec3 core = mix(vec3(1.0, 0.96, 0.84), vec3(1.0, 0.85, 0.7), uRage) * exp(-d * d * 70.0) * 1.5
            + body * exp(-d * d * 22.0) * (0.75 + 0.35 * fib)
            + ember * exp(-d * d * 8.5) * (0.75 + 0.25 * uRage)
            + vec3(0.35, 0.03, 0.01) * exp(-d * d * 3.6) * (0.5 + 0.4 * uRage);
  col += core * uEnergy * open;
  col += vec3(0.99, 0.5, 0.05) * exp(-d * d * 3.0) * 0.05 * uEnergy * (1.0 - open);

  // Thinking: a scanning arc orbits the core.
  float sweep = fract(qa / TAU - uTime * 0.55);
  col += vec3(1.0, 0.72, 0.25) * band(d, 0.64, 0.011) * uThink * (0.15 + pow(sweep, 4.0) * 1.1);

  // Surface reflections sit on the glass, so they ignore the gaze.
  // A curved window reflection across the dome, upper left.
  float arc = band(length(p - vec2(0.2, -0.22)), 0.78, 0.07) * smoothstep(0.1, 0.6, -p.x + p.y) * step(r, 0.82);
  col += vec3(0.8, 0.88, 1.0) * arc * 0.14;
  vec2 h1 = (p - vec2(-0.34, 0.4)) * vec2(1.0, 1.6);
  col += vec3(0.9, 0.95, 1.0) * smoothstep(0.16, 0.0, length(h1)) * 0.22;
  col += vec3(0.7, 0.82, 1.0) * smoothstep(0.08, 0.0, length(p - vec2(0.38, -0.44))) * 0.08;
  col *= mix(1.0, 0.5, smoothstep(0.5, 0.83, r));

  col = 1.0 - exp(-col * 1.25);
  vec3 outCol = mix(col, steel, smoothstep(0.83 - uPx, 0.83 + uPx, r));
  outCol += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(outCol * edge, edge);
}
`;

interface LensProps {
  size: number;
  className?: string;
}

const Frame = styled.div<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  flex-shrink: 0;
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

// Painted stand-in for browsers without WebGL.
const StillLens = styled.div`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, #fff3cf 0 6%, #fca311 14%, rgba(150, 52, 4, 0.9) 30%, #05070d 48%),
    #05070d;
  box-shadow:
    inset 0 0 0 5px #161c29,
    inset 0 0 0 6px #2a3346,
    inset 0 -6px 14px rgba(0, 0, 0, 0.8);
`;

const smooth = (current: number, target: number, rate: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-rate * dt));

const Lens = ({ size, className }: LensProps) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
      });
    } catch {
      setFailed(true);
      return;
    }
    const gl = renderer.gl;
    frame.appendChild(gl.canvas);
    renderer.setSize(size, size);
    // setSize pins the canvas in px; let the frame decide how large it shows.
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uGaze: { value: [0, 0] },
        uOpen: { value: 0 },
        uEnergy: { value: 0.9 },
        uThink: { value: 0 },
        uRage: { value: 0 },
        uPx: { value: 2 / (size * renderer.dpr) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const u = program.uniforms;

    const reduced = prefersReducedMotion();
    const state = { gx: 0, gy: 0, open: 0, energy: 0.9, think: 0, rage: 0, saccX: 0, saccY: 0, nextSaccade: 0 };
    let raf = 0;
    let last = performance.now();
    let onScreen = true;

    const step = (now: number, dt: number) => {
      const rect = frame.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const mode = signals.mode;

      // Where to look: the pointer while it moves, idle glances when it rests.
      let tx = 0;
      let ty = 0;
      let rate = 9;
      if (signals.pointerActive && now - signals.lastMoveAt < 5000) {
        const dx = signals.pointerX - cx;
        const dy = signals.pointerY - cy;
        const len = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, len / (Math.min(window.innerWidth, window.innerHeight) * 0.45));
        tx = (dx / len) * reach;
        ty = (-dy / len) * reach;
      } else {
        if (now > state.nextSaccade) {
          const a = Math.random() * Math.PI * 2;
          const m = Math.random() * 0.55;
          state.saccX = Math.cos(a) * m;
          state.saccY = Math.sin(a) * m;
          state.nextSaccade = now + 1600 + Math.random() * 2800;
        }
        tx = state.saccX;
        ty = state.saccY;
        rate = 18;
      }
      ty -= signals.scrollV * Math.exp(-(now - signals.scrollAt) / 260) * 0.7;
      const gl2 = Math.hypot(tx, ty);
      if (gl2 > 1) {
        tx /= gl2;
        ty /= gl2;
      }
      const glitch = (now - signals.glitchAt) / 260;
      const faulting = glitch >= 0 && glitch < 1;
      if (faulting) {
        tx = (Math.random() - 0.5) * 1.6;
        ty = (Math.random() - 0.5) * 1.6;
        rate = 60;
      }
      state.gx = smooth(state.gx, tx, rate, dt);
      state.gy = smooth(state.gy, ty, rate, dt);

      // Aperture: closed until boot, contracts when focusing, twitches on a section change.
      const booted = now >= signals.bootAt;
      let openTarget = !booted ? 0 : mode === 'thinking' ? 0.72 : mode === 'listening' ? 1.05 : signals.focus ? 0.84 : 1;
      if (faulting) openTarget *= 0.45 + Math.random() * 0.55;
      const blink = (now - signals.blinkAt) / 420;
      if (blink >= 0 && blink < 1) openTarget -= Math.sin(blink * Math.PI) * 0.35;
      state.open = smooth(state.open, openTarget, booted && state.open < 0.6 ? 2.4 : 7, dt);

      let energyTarget = signals.focus ? 1.02 : 0.88;
      if (mode === 'speaking') {
        // With a clip playing, the core follows the voice itself; otherwise it imitates speech.
        energyTarget = signals.voiceLevel
          ? 0.9 + 0.4 * signals.voiceLevel()
          : 0.92 + 0.32 * Math.abs(Math.sin(now * 0.017) * Math.sin(now * 0.0053 + 1.3));
      } else if (mode === 'thinking') {
        energyTarget = 0.72 + 0.1 * Math.sin(now * 0.006);
      }
      state.energy = smooth(state.energy, energyTarget, mode === 'speaking' ? 22 : 5, dt);
      state.think = smooth(state.think, mode === 'thinking' ? 1 : 0, 6, dt);
      const raging = now < signals.rageUntil || (faulting && Math.random() > 0.5);
      state.rage = smooth(state.rage, raging ? 1 : 0, raging ? 10 : 3, dt);

      u.uTime.value += dt;
      u.uGaze.value = [state.gx, state.gy];
      u.uOpen.value = state.open;
      u.uEnergy.value = state.energy;
      u.uThink.value = state.think;
      u.uRage.value = state.rage;
      renderer.render({ scene: mesh });
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(now, dt);
    };

    const start = () => {
      if (raf || reduced || !onScreen || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Reduced motion: a still, open lens that only repaints when its mode changes.
    let stillTimer = 0;
    if (reduced) {
      let painted = '';
      const paint = () => {
        const rage = performance.now() < signals.rageUntil;
        const key = `${signals.mode}${rage}`;
        if (key === painted) return;
        painted = key;
        u.uOpen.value = signals.mode === 'thinking' ? 0.75 : 1;
        u.uThink.value = signals.mode === 'thinking' ? 1 : 0;
        u.uEnergy.value = signals.mode === 'speaking' ? 1.05 : 0.9;
        u.uRage.value = rage ? 1 : 0;
        renderer.render({ scene: mesh });
      };
      paint();
      stillTimer = window.setInterval(paint, 250);
    }

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    io.observe(frame);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      window.clearInterval(stillTimer);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (gl.canvas.parentNode === frame) frame.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [size]);

  return (
    <Frame ref={frameRef} $size={size} className={className} aria-hidden="true">
      {failed && <StillLens />}
    </Frame>
  );
};

export default Lens;
