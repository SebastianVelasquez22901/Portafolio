import type { Lang } from '../../types';

// The browser's own speech engines: A.E.G.I.S. reads its lines aloud and, where the
// browser supports it, listens. Nothing is recorded or sent anywhere by this code.

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Prefer regional Spanish voices and calm, low ones where the platform names them.
const PREFERRED: Record<Lang, string[]> = {
  es: ['es-MX', 'es-US', 'es-419', 'es-ES', 'es'],
  en: ['en-GB', 'en-US', 'en'],
};
const CALM = /(daniel|david|guy|ryan|jorge|pablo|raul|alvaro|diego|thomas|george|google)/i;

function chooseVoice(lang: Lang) {
  const voices = window.speechSynthesis.getVoices();
  for (const tag of PREFERRED[lang]) {
    const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(tag.toLowerCase()));
    if (matches.length) return matches.find((v) => CALM.test(v.name)) ?? matches[0];
  }
  return undefined;
}

export function speak(text: string, lang: Lang) {
  if (!canSpeak || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const line = new SpeechSynthesisUtterance(text.replace(/A\.E\.G\.I\.S\./g, 'Aegis'));
  line.lang = lang === 'es' ? 'es-MX' : 'en-GB';
  const voice = chooseVoice(lang);
  if (voice) line.voice = voice;
  line.pitch = 0.78;
  line.rate = 0.96;
  synth.speak(line);
}

// Some browsers only allow speech that starts inside a click; an empty line unlocks it.
export function primeSpeech() {
  if (!canSpeak) return;
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}

export function hush() {
  if (canSpeak) window.speechSynthesis.cancel();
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
