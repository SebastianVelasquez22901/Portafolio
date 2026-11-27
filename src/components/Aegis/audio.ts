// One AudioContext for everything A.E.G.I.S. synthesises: the guitar, its voice and
// the effects around it.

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

export function audioContext() {
  return ctx;
}

// Whether this moment still counts as the visitor's click or keypress.
const activated = () => navigator.userActivation?.isActive ?? false;

// The context once sound is allowed: now, or as soon as this click resumes it. Outside a
// click a suspended context stays silent, so nothing piles up to play on the next one.
export function audioReady(): Promise<AudioContext | null> {
  unlockAudio();
  const audio = ctx;
  if (!audio) return Promise.resolve(null);
  if (audio.state === 'running') return Promise.resolve(audio);
  if (!activated()) return Promise.resolve(null);
  return audio.resume().then(
    () => (audio.state === 'running' ? audio : null),
    () => null,
  );
}

// Plays a synthesised sound only when it can be heard straight away.
export function withAudio(play: (audio: AudioContext) => void) {
  void audioReady().then((audio) => audio && play(audio));
}
