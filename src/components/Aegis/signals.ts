export type AegisMode = 'idle' | 'thinking' | 'speaking' | 'listening';

// Shared, mutable state the lenses read every frame. Kept outside React so the
// render loop never waits on a re-render.
export const signals = {
  pointerX: 0,
  pointerY: 0,
  pointerActive: false,
  lastMoveAt: 0,
  focus: false,
  mode: 'idle' as AegisMode,
  blinkAt: -10000,
  scrollV: 0,
  scrollAt: -10000,
  bootAt: Number.POSITIVE_INFINITY,
  // Until this time the core burns HAL red instead of amber.
  rageUntil: -10000,
  // A short electrical fault: the gaze jumps and the aperture stutters.
  glitchAt: -10000,
  // How loud the voice is right now (0–1), while a clip plays.
  voiceLevel: null as (() => number) | null,
};
