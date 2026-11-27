// A plucked, overdriven string synthesised in the browser (Karplus–Strong), so
// A.E.G.I.S. can demonstrate a sweep-picked arpeggio without shipping audio files.

let ctx: AudioContext | null = null;

// Must run inside the visitor's click or keypress; browsers only allow audio after one.
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function pluck(audio: AudioContext, freq: number, seconds: number) {
  const rate = audio.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = audio.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(rate / freq));
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i += 1) ring[i] = Math.random() * 2 - 1;
  let idx = 0;
  let prev = 0;
  for (let i = 0; i < length; i += 1) {
    const current = ring[idx];
    const next = 0.4985 * (current + prev);
    prev = current;
    ring[idx] = next;
    out[i] = current;
    idx = (idx + 1) % period;
  }
  return buffer;
}

function driveCurve(amount: number) {
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i += 1) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

const A = 220;
const semis = (n: number) => A * 2 ** (n / 12);
// A minor across five strings and back: A C E A C E A, then down again.
const ARPEGGIO = [0, 3, 7, 12, 15, 19, 24, 19, 15, 12, 7, 3, 0].map(semis);

export function playArpeggio(): boolean {
  unlockAudio();
  const audio = ctx;
  if (!audio) return false;

  const drive = audio.createWaveShaper();
  drive.curve = driveCurve(4);
  drive.oversample = '4x';
  const tone = audio.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 4200;
  const master = audio.createGain();
  master.gain.value = 0.22;
  drive.connect(tone).connect(master).connect(audio.destination);

  const start = audio.currentTime + 0.05;
  const step = 0.085;
  ARPEGGIO.forEach((freq, i) => {
    const last = i === ARPEGGIO.length - 1;
    const src = audio.createBufferSource();
    src.buffer = pluck(audio, freq, last ? 1.6 : 0.5);
    const env = audio.createGain();
    const t = start + i * step;
    env.gain.setValueAtTime(0.9, t);
    // Each note is damped as the pick sweeps on, the way a clean sweep sounds.
    if (!last) env.gain.setTargetAtTime(0.0001, t + step * 1.1, 0.03);
    src.connect(env).connect(drive);
    src.start(t);
  });
  return true;
}
