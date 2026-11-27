import { audioContext, withAudio } from './audio';

// The sound around A.E.G.I.S.'s voice, synthesised on the spot: a channel that opens and
// closes, a resonant body under each word, and the system powering up or down. The
// browser's speech engine cannot be filtered, so the machine is layered under it instead.

function out(audio: AudioContext, level: number) {
  const gain = audio.createGain();
  gain.gain.value = level;
  gain.connect(audio.destination);
  return gain;
}

function tone(
  audio: AudioContext,
  dest: AudioNode,
  type: OscillatorType,
  from: number,
  to: number,
  t: number,
  seconds: number,
  peak: number,
) {
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  const env = audio.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(env).connect(dest);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

let noiseBuffer: AudioBuffer | null = null;

function noise(audio: AudioContext, dest: AudioNode, t: number, seconds: number, freq: number, peak: number) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== audio.sampleRate) {
    noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer;
  const band = audio.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = freq;
  band.Q.value = 1.4;
  const env = audio.createGain();
  env.gain.setValueAtTime(peak, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(band).connect(env).connect(dest);
  src.start(t);
  src.stop(t + seconds + 0.02);
}

function driveCurve(amount: number) {
  const curve = new Float32Array(512);
  for (let i = 0; i < curve.length; i += 1) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

// A low thump and a rising two-note blip: a transmission is coming.
export function openChannel() {
  withAudio((audio) => {
    const t = audio.currentTime + 0.01;
    const bus = out(audio, 0.9);
    tone(audio, bus, 'sine', 90, 48, t, 0.18, 0.32);
    noise(audio, bus, t, 0.035, 2400, 0.05);
    tone(audio, bus, 'triangle', 880, 880, t + 0.03, 0.05, 0.045);
    tone(audio, bus, 'triangle', 1320, 1320, t + 0.085, 0.06, 0.04);
  });
}

// One soft falling blip with a breath of static: over.
export function closeChannel() {
  withAudio((audio) => {
    const t = audio.currentTime + 0.02;
    const bus = out(audio, 0.9);
    tone(audio, bus, 'triangle', 990, 660, t, 0.07, 0.03);
    noise(audio, bus, t + 0.02, 0.09, 1600, 0.025);
  });
}

// A sweep up from the floor, then the system confirms it is listening.
export function powerUp() {
  withAudio((audio) => {
    const t = audio.currentTime + 0.02;
    const bus = out(audio, 0.9);
    const warm = audio.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 420;
    warm.connect(bus);
    tone(audio, bus, 'sine', 36, 98, t, 0.6, 0.35);
    tone(audio, warm, 'sawtooth', 36, 98, t, 0.6, 0.09);
    noise(audio, bus, t, 0.05, 1800, 0.05);
    tone(audio, bus, 'square', 660, 660, t + 0.5, 0.05, 0.025);
    tone(audio, bus, 'square', 990, 990, t + 0.57, 0.08, 0.022);
  });
}

export function powerDown() {
  withAudio((audio) => {
    const t = audio.currentTime + 0.02;
    const bus = out(audio, 0.9);
    const warm = audio.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 380;
    warm.connect(bus);
    tone(audio, bus, 'square', 660, 440, t, 0.07, 0.022);
    tone(audio, bus, 'sine', 98, 32, t + 0.04, 0.55, 0.3);
    tone(audio, warm, 'sawtooth', 98, 32, t + 0.04, 0.55, 0.08);
  });
}

// Override: a stutter of static over a distorted growl.
export function glitchBurst() {
  withAudio((audio) => {
    const t = audio.currentTime + 0.01;
    const bus = out(audio, 0.8);
    for (let i = 0; i < 4; i += 1) noise(audio, bus, t + i * 0.06, 0.03, 700 + i * 450, 0.07);
    const drive = audio.createWaveShaper();
    drive.curve = driveCurve(6);
    const dark = audio.createBiquadFilter();
    dark.type = 'lowpass';
    dark.frequency.value = 650;
    drive.connect(dark).connect(bus);
    tone(audio, drive, 'sawtooth', 52, 38, t, 0.45, 0.5);
  });
}

export interface Body {
  pulse: () => void;
  stop: () => void;
}

const BODY_REST = 0.012;
const BODY_PEAK = 0.03;
const FORMANT_REST = 200;
const FORMANT_OPEN = 420;

// A resonant drone tuned low, opened a little on every word, so the voice sounds like it
// comes out of a machine rather than a speaker.
export function startBody(): Body | null {
  const audio = audioContext();
  if (audio?.state !== 'running') return null;
  const t = audio.currentTime;
  const bus = out(audio, 1);

  const env = audio.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(BODY_REST, t + 0.15);

  // A slow flutter, so the drone never sits perfectly still.
  const tremolo = audio.createGain();
  tremolo.gain.value = 0.8;
  const lfo = audio.createOscillator();
  lfo.frequency.value = 4;
  const depth = audio.createGain();
  depth.gain.value = 0.2;
  lfo.connect(depth).connect(tremolo.gain);

  const formant = audio.createBiquadFilter();
  formant.type = 'lowpass';
  formant.frequency.value = FORMANT_REST;
  formant.Q.value = 7;

  formant.connect(tremolo).connect(env).connect(bus);

  const sources = [
    { type: 'sawtooth' as const, freq: 41.2, detune: -6 },
    { type: 'sawtooth' as const, freq: 61.8, detune: 5 },
    { type: 'sine' as const, freq: 20.6, detune: 0 },
  ].map(({ type, freq, detune }) => {
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(formant);
    osc.start(t);
    return osc;
  });
  lfo.start(t);

  let stopped = false;
  return {
    pulse() {
      if (stopped) return;
      const now = audio.currentTime;
      env.gain.setTargetAtTime(BODY_PEAK, now, 0.015);
      env.gain.setTargetAtTime(BODY_REST, now + 0.07, 0.09);
      formant.frequency.setTargetAtTime(FORMANT_OPEN, now, 0.02);
      formant.frequency.setTargetAtTime(FORMANT_REST, now + 0.06, 0.1);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      const now = audio.currentTime;
      // Hold where the envelope is, so the fade starts from there instead of jumping.
      if (env.gain.cancelAndHoldAtTime) env.gain.cancelAndHoldAtTime(now);
      else env.gain.cancelScheduledValues(now);
      env.gain.setTargetAtTime(0.0001, now, 0.08);
      [...sources, lfo].forEach((osc) => osc.stop(now + 0.5));
    },
  };
}
