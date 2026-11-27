import type { Lang } from '../../types';
import { audioReady, unlockAudio } from './audio';
import { closeChannel, openChannel, startBody, type Body } from './sfx';
import { signals } from './signals';
import { pronounce, spokenKey } from './spoken';

// A.E.G.I.S.'s voice. Its lines are pre-rendered clips (aegis-voice/generate.py), fetched
// one at a time as they are spoken; a line without a clip falls back to the browser's
// own speech engine. Where the browser supports it, it also listens. Nothing is
// recorded or sent anywhere by this code.

const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;
export const canSpeak = hasSynth || (typeof window !== 'undefined' && 'AudioContext' in window);

// The channel opens first; then the voice comes through it.
const LEAD_MS = 170;
// A clip slower than this to arrive is dropped for the browser's voice.
const FETCH_TIMEOUT_MS = 2500;

// ── Clips ────────────────────────────────────────────────────────────────────

// Per language, each line's key → [duration in ms, version].
type Manifest = Record<Lang, Record<string, [number, string]>>;

let manifest: Manifest | null = null;
let manifestLoad: Promise<Manifest | null> | null = null;

// Loads the index of clips; called when the voice is turned on, so visitors who never
// turn it on download nothing.
export function prepareVoice() {
  manifestLoad ??= import('./voice-manifest.json')
    .then((m) => (manifest = m.default as unknown as Manifest))
    .catch(() => null);
  return manifestLoad;
}

const clipUrl = (lang: Lang, key: string, v: string) => `${import.meta.env.BASE_URL}voice/${lang}/${key}.mp3?v=${v}`;

// Decoded clips, most recent last; a handful is plenty for a conversation.
const clips = new Map<string, Promise<AudioBuffer | null>>();
const CACHE_SIZE = 24;

function clipFor(text: string, lang: Lang, audio: AudioContext): Promise<AudioBuffer | null> {
  const key = spokenKey(text, lang);
  const entry = manifest?.[lang][key];
  if (!entry) return Promise.resolve(null);
  const url = clipUrl(lang, key, entry[1]);
  let clip = clips.get(url);
  if (clip) {
    clips.delete(url);
  } else {
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
    clip = fetch(url, { signal: abort.signal })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((bytes) => audio.decodeAudioData(bytes))
      .catch(() => {
        clips.delete(url);
        return null;
      })
      .finally(() => window.clearTimeout(timer));
  }
  clips.set(url, clip);
  if (clips.size > CACHE_SIZE) clips.delete(clips.keys().next().value!);
  return clip;
}

// How long a line takes to say, when its clip is known; 0 otherwise.
export function voiceMs(text: string, lang: Lang) {
  const entry = manifest?.[lang][spokenKey(text.trim(), lang)];
  return entry ? entry[0] + LEAD_MS : 0;
}

let playing: AudioBufferSourceNode | null = null;

function playClip(audio: AudioContext, buffer: AudioBuffer, startAt: number, turn: number) {
  const src = audio.createBufferSource();
  src.buffer = buffer;
  const meter = audio.createAnalyser();
  meter.fftSize = 1024;
  src.connect(meter);
  meter.connect(audio.destination);

  // The lens reads how loud the voice is right now, frame by frame.
  const samples = new Float32Array(meter.fftSize);
  signals.voiceLevel = () => {
    meter.getFloatTimeDomainData(samples);
    let sum = 0;
    for (let i = 0; i < samples.length; i += 1) sum += samples[i] * samples[i];
    const db = 10 * Math.log10(sum / samples.length + 1e-10);
    return Math.max(0, Math.min(1, (db + 42) / 30));
  };

  src.onended = () => {
    if (playing !== src) return;
    playing = null;
    signals.voiceLevel = null;
    if (turn === speaking) closeChannel();
  };
  playing = src;
  src.start(audio.currentTime + Math.max(0, (startAt - performance.now()) / 1000));
}

// ── The browser's voice, for lines without a clip ───────────────────────────

// Male voices above all, then the closest region: pitched down, they turn deep and
// metallic instead of strained.
const PREFERRED: Record<Lang, string[]> = {
  es: ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-ES', 'es'],
  en: ['en-GB', 'en-US', 'en'],
};
const FEMALE = /(female|sabina|helena|laura|paulina|monica|elvira|dalia|salome|zira|hazel|susan|samantha|karen|libby|sonia|aria|jenny|google español|google us english)/i;
const MALE = /(\bmale\b|daniel|david|guy|ryan|jorge|pablo|raul|alvaro|diego|juan|gonzalo|thomas|george|mark|james)/i;

function chooseVoice(lang: Lang) {
  const tags = PREFERRED[lang].map((t) => t.toLowerCase());
  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -Infinity;
  for (const v of window.speechSynthesis.getVoices()) {
    const rank = tags.findIndex((tag) => v.lang.toLowerCase().replace('_', '-').startsWith(tag));
    if (rank < 0) continue;
    const score = (FEMALE.test(v.name) ? -4 : MALE.test(v.name) ? 4 : 0) + (v.localService ? 0.5 : 0) - rank * 0.3;
    if (score > bestScore) {
      best = v;
      bestScore = score;
    }
  }
  return best;
}

// The line being spoken, held so the browser cannot collect it before it ends.
let utterance: SpeechSynthesisUtterance | null = null;
let body: Body | null = null;

function endBody() {
  body?.stop();
  body = null;
}

function speakWithBrowser(text: string, lang: Lang, startAt: number, turn: number) {
  if (!hasSynth) return;
  const line = new SpeechSynthesisUtterance(pronounce(text, lang));
  line.lang = lang === 'es' ? 'es-MX' : 'en-GB';
  const voice = chooseVoice(lang);
  if (voice) line.voice = voice;
  line.pitch = 0.25;
  line.rate = 0.86;

  line.onstart = () => {
    if (utterance !== line) return;
    endBody();
    const own = startBody();
    body = own;
    // Some engines never report the end; the drone must not outlive the line.
    window.setTimeout(() => body === own && endBody(), text.length * 130 + 5000);
  };
  line.onboundary = (e) => {
    if (utterance === line && e.name === 'word') body?.pulse();
  };
  const done = () => {
    if (utterance !== line) return;
    utterance = null;
    endBody();
    if (turn === speaking) closeChannel();
  };
  line.onend = done;
  line.onerror = done;

  utterance = line;
  pending = window.setTimeout(() => {
    pending = 0;
    if (utterance === line) window.speechSynthesis.speak(line);
  }, Math.max(0, startAt - performance.now()));
}

// ── Speaking ─────────────────────────────────────────────────────────────────

// Each line gets a turn; anything that arrives for an older turn is dropped.
let speaking = 0;
let pending = 0;

function stop() {
  speaking += 1;
  window.clearTimeout(pending);
  pending = 0;
  if (playing) {
    const src = playing;
    playing = null;
    signals.voiceLevel = null;
    try {
      src.stop();
    } catch {
      // Not started yet.
    }
  }
  if (utterance) {
    utterance = null;
    window.speechSynthesis.cancel();
  }
  endBody();
}

export function speak(text: string, lang: Lang) {
  const line = text.trim();
  if (!canSpeak || !line) return;
  stop();
  const turn = speaking;
  const startAt = performance.now() + LEAD_MS;
  openChannel();
  // Asked now, while a click that led here still counts.
  const ready = audioReady();
  void prepareVoice()
    .then(() => ready)
    .then(async (audio) => [audio, audio ? await clipFor(line, lang, audio) : null] as const)
    .then(([audio, clip]) => {
      if (turn !== speaking) return;
      if (audio && clip) return playClip(audio, clip, startAt, turn);
      const hasClip = voiceMs(line, lang) > 0;
      // A line with a clip, before any click allows sound: silence beats switching voices.
      if (hasClip && !audio) return;
      if (import.meta.env.DEV && !hasClip) console.debug(`[aegis] no clip for [${lang}] ${spokenKey(line, lang)}: ${line}`);
      speakWithBrowser(line, lang, startAt, turn);
    });
}

// Some browsers only allow sound that starts inside a click; this runs in one.
export function primeSpeech() {
  unlockAudio();
  void prepareVoice();
  if (hasSynth) window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}

export function hush() {
  if (canSpeak) stop();
}

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  abort: () => void;
}

type RecognitionCtor = new () => Recognition;

const Recognizer: RecognitionCtor | undefined =
  typeof window === 'undefined'
    ? undefined
    : ((window as unknown as { SpeechRecognition?: RecognitionCtor }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: RecognitionCtor }).webkitSpeechRecognition);

export const canListen = !!Recognizer;

// Streams what it hears into `onText`; the last call has `final` set. Returns a stop function.
export function listen(lang: Lang, onText: (text: string, final: boolean) => void, onEnd: () => void) {
  if (!Recognizer) return () => undefined;
  const rec = new Recognizer();
  rec.lang = lang === 'es' ? 'es-MX' : 'en-US';
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    let text = '';
    let final = false;
    for (let i = 0; i < e.results.length; i += 1) {
      text += e.results[i][0].transcript;
      if (e.results[i].isFinal) final = true;
    }
    onText(text.trim(), final);
  };
  rec.onend = onEnd;
  rec.onerror = onEnd;
  try {
    rec.start();
  } catch {
    onEnd();
  }
  return () => rec.abort();
}
