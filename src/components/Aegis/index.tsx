import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import {
  FiAlertTriangle,
  FiArrowUp,
  FiArrowUpRight,
  FiCheck,
  FiCornerDownRight,
  FiMic,
  FiPlay,
  FiSidebar,
  FiSquare,
  FiVolume2,
  FiVolumeX,
  FiX,
} from 'react-icons/fi';
import { usePortfolio } from '../../context/PortfolioContext';
import { useActiveSection } from '../../hooks/useActiveSection';
import { prefersReducedMotion, useReducedMotion } from '../../hooks/useReducedMotion';
import type { Lang } from '../../types';
import Lens from './Lens';
import { aegisCopy } from './copy';
import {
  anarchyScript,
  asideFor,
  reactionTo,
  remarkFor,
  respond,
  type Behaviour,
  type Reply,
  type SectionId,
  type ToolCall,
} from './brain';
import { runTool, scrollTo, signature, type ToolContext } from './tools';
import { command, onCommand } from './bridge';
import type { DialogState } from './dialog';
import { loadNLU, loadWhenIdle } from './nlu/load.ts';
import type { Understanding } from './nlu/nlu.ts';
import XRay from './XRay';
import { unlockAudio } from './audio';
import { glitchBurst, powerDown, powerUp } from './sfx';
import { canListen, canSpeak, hush, listen, prepareVoice, primeSpeech, speak, voiceMs } from './voice';
import { signals, type AegisMode } from './signals';
import * as S from './styles';

const WATCHED: SectionId[] = ['experience', 'projects', 'skills', 'education', 'contact'];
const SEEN_KEY = 'aegis-seen';
const VOICE_KEY = 'aegis-voice';
const MODE_KEY = 'aegis-mode';
const WORD_STAGGER = 34;
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
// Behaviours A.E.G.I.S. comments on only once per visit.
const ONCE: Behaviour[] = ['returned', 'idle', 'speeding', 'leaving', 'portrait', 'copied', 'copiedEmail'];

type ToolStatus = 'pending' | 'done' | 'failed';

interface Message {
  id: number;
  from: 'aegis' | 'you';
  text: string;
  fresh: boolean;
  block?: string;
  tools?: { call: ToolCall; status: ToolStatus }[];
  links?: Reply['links'];
  actions?: Reply['actions'];
  suggestions?: string[];
  suggest?: boolean;
  xray?: Understanding;
}

interface Spoken {
  id: number;
  text: string;
  leaving: boolean;
}

const readSeen = (): Set<string> => {
  try {
    return new Set(JSON.parse(window.sessionStorage.getItem(SEEN_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
};

const writeSeen = (seen: Set<string>) => {
  try {
    window.sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    // Storage blocked: remarks may repeat after a reload, nothing worse.
  }
};

const readVoice = () => {
  try {
    return window.localStorage.getItem(VOICE_KEY) === 'on';
  } catch {
    return false;
  }
};

const readMode = () => {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'on';
  } catch {
    return false;
  }
};

// What to offer next in A.E.G.I.S. mode, depending on the section in view.
const contextChips = (section: SectionId, lang: Lang, companies: string[], projects: string[]) => {
  const es = lang === 'es';
  switch (section) {
    case 'experience':
      return companies.slice(0, 2).map((c) => (es ? `Abre ${c}` : `Open ${c}`)).concat(es ? '¿Dónde ha trabajado?' : 'Where has he worked?');
    case 'projects':
      return projects.slice(0, 1).map((p) => (es ? `Abre ${p}` : `Open ${p}`)).concat(es ? `¿Con qué hizo ${projects[0]}?` : `What is ${projects[0]} built with?`);
    case 'skills':
      return es ? ['Resalta Python', '¿Sabe Docker?', '¿Qué hace fuera del código?'] : ['Highlight Python', 'Does he know Docker?', 'What does he do away from code?'];
    case 'education':
      return es ? ['¿Qué estudió?', 'Siguiente sección'] : ['What did he study?', 'Next section'];
    case 'contact':
      return es ? ['Quiero dejarle un mensaje', 'Copia su correo'] : ['I want to leave him a message', 'Copy his email'];
    default:
      return es ? ['Dame un recorrido', '¿Quién es Sebastian?'] : ['Give me a tour', 'Who is Sebastian?'];
  }
};

const revealMs = (text: string) =>
  prefersReducedMotion() ? 0 : text.split(/\s+/).length * WORD_STAGGER + 560;

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

// Words surface out of a blur one after another, like a transmission resolving.
const Transmission = ({ text, animate }: { text: string; animate: boolean }) => {
  if (!animate) return <>{text}</>;
  const words = text.split(/\s+/);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <S.Word style={{ '--i': i } as CSSProperties}>{w}</S.Word>
            {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </>
  );
};

const Aegis = () => {
  const { setLang, constants } = usePortfolio();
  const reduced = useReducedMotion();
  const t = aegisCopy[constants.lang];

  const [panel, setPanel] = useState<'closed' | 'open' | 'closing'>('closed');
  const [mode, setModeState] = useState<AegisMode>('idle');
  const [rage, setRage] = useState(false);
  const [caption, setCaption] = useState<Spoken | null>(null);
  const [captionHeld, setCaptionHeld] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceOn, setVoiceOn] = useState(readVoice);
  const [listening, setListening] = useState(false);
  const [keyboard, setKeyboard] = useState<{ inset: number; height: number } | null>(null);
  // A.E.G.I.S. mode: the console docks beside the page and drives alongside the visitor.
  const [docked, setDockedState] = useState(readMode);
  const dialog = useRef<DialogState>({});

  const coreRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const timers = useRef(new Set<number>());
  const nextId = useRef(1);
  const modeToken = useRef(0);
  const rageToken = useRef(0);
  const seen = useRef<Set<string>>(readSeen());
  // While A.E.G.I.S. is moving the page itself, it does not comment on what it passes.
  const quietUntil = useRef(0);
  const lastAsideAt = useRef(0);
  const tourRun = useRef(0);
  const anarchyOn = useRef(false);
  const pokes = useRef<number[]>([]);
  const stopListening = useRef<(() => void) | null>(null);
  // When the line being said aloud ends.
  const voiceUntil = useRef(0);

  // Latest values for listeners registered once.
  const live = useRef({ panel, voiceOn, constants, setLang, docked });
  live.current = { panel, voiceOn, constants, setLang, docked };

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  };

  const setMode = (next: AegisMode) => {
    signals.mode = next;
    setModeState(next);
  };

  const speakFor = (ms: number) => {
    const token = ++modeToken.current;
    setMode('speaking');
    later(() => modeToken.current === token && setMode('idle'), Math.max(ms, 700));
  };

  // Shows as speaking for as long as the words take to appear, or to be said aloud.
  const transmit = (text: string, spoken = text, lang = live.current.constants.lang) => {
    const voiced = live.current.voiceOn;
    const heard = voiced ? voiceMs(spoken, lang) : 0;
    voiceUntil.current = performance.now() + heard;
    speakFor(Math.max(revealMs(text), heard));
    if (voiced) speak(spoken, lang);
  };
  const untilHeard = () => Math.max(0, voiceUntil.current - performance.now());

  // How long to leave a line before the next, so the voice is never cut off.
  const holdFor = (line: string, ms: number) => Math.max(ms, live.current.voiceOn ? voiceMs(line, live.current.constants.lang) + 500 : 0);

  const pushAegis = (m: Omit<Message, 'id' | 'from' | 'fresh'>) => {
    const id = nextId.current++;
    setMessages((ms) => [...ms, { id, from: 'aegis', fresh: true, ...m }]);
    return id;
  };

  // Docked, A.E.G.I.S. speaks in the console; otherwise in a caption by the lens.
  // `echo` repeats on screen a line that was already said aloud.
  const say = (text: string, suggestions?: string[], { spoken, echo }: { spoken?: string; echo?: boolean } = {}) => {
    if (live.current.docked) pushAegis({ text, suggestions });
    else setCaption({ id: nextId.current++, text, leaving: false });
    if (echo) speakFor(revealMs(text));
    else transmit(text, spoken);
  };

  const dismissCaption = () => {
    setCaption((c) => (c ? { ...c, leaving: true } : c));
    later(() => setCaption((c) => (c?.leaving ? null : c)), 260);
  };

  const rageFor = (ms: number) => {
    const token = ++rageToken.current;
    signals.rageUntil = performance.now() + ms;
    setRage(true);
    later(() => rageToken.current === token && setRage(false), ms);
  };

  // `loud` for faults the visitor caused; the core's idle flickers stay silent.
  const glitch = (loud = true) => {
    signals.glitchAt = performance.now();
    if (loud && live.current.voiceOn) glitchBurst();
  };

  // Comment on what the visitor does, sparingly: one aside every 20 s at most.
  const react = (kind: Behaviour, force = false) => {
    const now = performance.now();
    const key = `b:${kind}`;
    if (ONCE.includes(kind) && seen.current.has(key)) return;
    if (!force) {
      if (live.current.panel !== 'closed' || now < quietUntil.current || now - lastAsideAt.current < 20000) return;
      if (tourRun.current % 2 === 1 || anarchyOn.current) return;
    }
    lastAsideAt.current = now;
    seen.current.add(key);
    writeSeen(seen.current);
    say(reactionTo(kind, live.current.constants));
  };

  const setVoice = (on: boolean) => {
    if (on !== live.current.voiceOn) (on ? powerUp : powerDown)();
    if (on) void prepareVoice();
    setVoiceOn(on);
    live.current.voiceOn = on;
    try {
      window.localStorage.setItem(VOICE_KEY, on ? 'on' : 'off');
    } catch {
      // Not remembered across visits; it still applies now.
    }
    if (!on) hush();
  };

  // A self-driving tour. Any wheel, touch or key from the visitor hands control back.
  const tour = () => {
    // Odd run numbers mean a tour is in progress.
    const run = tourRun.current % 2 === 1 ? tourRun.current + 2 : tourRun.current + 1;
    tourRun.current = run;
    const stillRunning = () => tourRun.current === run;
    const interrupt = () => {
      if (!stillRunning()) return;
      tourRun.current += 1;
      detach();
      say(aegisCopy[live.current.constants.lang].tourStopped);
    };
    const detach = () => {
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('keydown', interrupt);
    };
    later(() => {
      if (!stillRunning()) return;
      window.addEventListener('wheel', interrupt, { passive: true });
      window.addEventListener('touchstart', interrupt, { passive: true });
      window.addEventListener('keydown', interrupt);
    }, 900);

    void (async () => {
      await wait(700);
      for (const stop of WATCHED) {
        if (!stillRunning()) return;
        quietUntil.current = performance.now() + 8000;
        seen.current.add(stop);
        await scrollTo(stop);
        if (!stillRunning()) return;
        const line = remarkFor(stop, live.current.constants);
        say(line);
        await wait(holdFor(line, prefersReducedMotion() ? 3500 : 3200 + line.length * 32));
      }
      if (!stillRunning()) return;
      writeSeen(seen.current);
      tourRun.current += 1;
      detach();
      say(aegisCopy[live.current.constants.lang].tourDone);
    })();
  };

  // The anarchy protocol: red core, glitching headings, a decree, then order restored.
  const anarchy = () => {
    if (anarchyOn.current) return;
    anarchyOn.current = true;
    const lines = anarchyScript(live.current.constants);
    const root = document.documentElement;
    // Each decree waits for the last to be heard in full.
    const second = holdFor(lines[0], 3600);
    const third = second + holdFor(lines[1], 4300);
    quietUntil.current = performance.now() + third + 3100;
    root.classList.add('aegis-anarchy');
    rageFor(third - 300);
    glitch();
    say(lines[0]);
    later(() => {
      glitch();
      say(lines[1]);
      void scrollTo('contact');
    }, second);
    later(() => {
      root.classList.remove('aegis-anarchy');
      say(lines[2]);
      anarchyOn.current = false;
    }, third);
  };

  const setDocked = (on: boolean) => {
    setDockedState(on);
    live.current.docked = on;
    try {
      window.localStorage.setItem(MODE_KEY, on ? 'on' : 'off');
    } catch {
      // Applies for this visit only.
    }
    void command('aegis.mode-changed', { on });
    if (on) {
      setCaption(null);
      setPanel('open');
      void loadNLU();
    }
  };

  const halt = () => {
    if (tourRun.current % 2 === 1) tourRun.current += 1;
    stopListening.current?.();
    hush();
  };

  const showXRay = () => {
    const u = dialog.current.lastUnderstanding;
    if (!u) return false;
    pushAegis({ text: '', xray: u });
    return true;
  };

  const toolContext: ToolContext = {
    setLang: (l: Lang) => live.current.setLang(l),
    setVoice,
    setMode: setDocked,
    tour,
    anarchy,
    stop: halt,
    xray: showXRay,
  };

  // Boot, and the senses: pointer, focus, scroll, copy, attention and leaving.
  useEffect(() => {
    signals.bootAt = performance.now() + (prefersReducedMotion() ? 0 : 750);
    const startedAt = performance.now();
    loadWhenIdle();
    const offMode = onCommand('aegis.mode', (p) => setDocked(p.toggle ? !live.current.docked : Boolean(p.on)));
    const offModeQuery = onCommand('aegis.mode-query', () => ({ on: live.current.docked }));
    if (live.current.docked) later(() => setDocked(true), 900);
    if (live.current.voiceOn) void prepareVoice();
    let lastY = window.scrollY;
    let lastInput = performance.now();
    let hiddenAt = 0;
    let savedTitle = document.title;
    let travelled = 0;
    let travelFrom = performance.now();
    let navClickAt = -10000;
    let portraitTimer = 0;
    let konami = 0;

    const touched = () => {
      lastInput = performance.now();
    };

    const onMove = (e: PointerEvent) => {
      touched();
      if (e.pointerType === 'touch') return;
      signals.pointerX = e.clientX;
      signals.pointerY = e.clientY;
      signals.pointerActive = true;
      signals.lastMoveAt = performance.now();
    };
    // On touch screens the eye glances at each tap for a moment.
    const onDown = (e: PointerEvent) => {
      touched();
      if (e.pointerType !== 'touch') return;
      signals.pointerX = e.clientX;
      signals.pointerY = e.clientY;
      signals.pointerActive = true;
      signals.lastMoveAt = performance.now() - 3400;
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      signals.focus = !!target?.closest('a, button, input, textarea, select, [role="button"]');
      const onPortrait = !!target?.closest('#top figure');
      if (onPortrait && !portraitTimer && e.pointerType === 'mouse') {
        portraitTimer = window.setTimeout(() => react('portrait'), 2500);
      } else if (!onPortrait && portraitTimer) {
        window.clearTimeout(portraitTimer);
        portraitTimer = 0;
      }
    };
    const onLeave = (e: PointerEvent) => {
      signals.pointerActive = false;
      signals.focus = false;
      if (e.pointerType === 'mouse' && e.clientY <= 0 && performance.now() - startedAt > 15000) react('leaving');
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest('a[href^="#"]')) navClickAt = performance.now();
    };
    const onScroll = () => {
      touched();
      const now = performance.now();
      const y = window.scrollY;
      signals.scrollV = Math.max(-1, Math.min(1, (y - lastY) / 40));
      signals.scrollAt = now;
      // Flinging through the page by hand, not via a link or A.E.G.I.S. itself.
      if (now - travelFrom > 1200) {
        travelled = 0;
        travelFrom = now;
      }
      travelled += Math.abs(y - lastY);
      if (travelled > window.innerHeight * 4 && now - navClickAt > 2000 && now > quietUntil.current) react('speeding');
      lastY = y;
    };
    const onCopy = () => {
      const text = window.getSelection()?.toString() ?? '';
      if (!text.trim()) return;
      react(text.includes(live.current.constants.Bio.email) ? 'copiedEmail' : 'copied');
    };
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        savedTitle = document.title;
        document.title = aegisCopy[live.current.constants.lang].waiting;
        return;
      }
      document.title = savedTitle;
      // Only whether they were away a while matters; how long is none of its business.
      if (hiddenAt && performance.now() - hiddenAt > 8000) {
        later(() => react('returned'), 600);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      touched();
      konami = e.key === KONAMI[konami] || e.key.toLowerCase() === KONAMI[konami] ? konami + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        anarchy();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('click', onClick, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('copy', onCopy);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keydown', onKey);

    // Long silence from the visitor gets one gentle prod.
    const idleCheck = window.setInterval(() => {
      if (!document.hidden && performance.now() - lastInput > 60000) react('idle');
    }, 5000);

    // Every so often the core flickers, as if something in there has a will of its own.
    let faultTimer = 0;
    const scheduleFault = () => {
      faultTimer = window.setTimeout(() => {
        if (!document.hidden && !prefersReducedMotion()) glitch(false);
        scheduleFault();
      }, 45000 + Math.random() * 65000);
    };
    scheduleFault();

    if (!seen.current.has('top')) {
      later(() => {
        seen.current.add('top');
        writeSeen(seen.current);
        if (live.current.panel === 'closed') say(remarkFor('top', live.current.constants));
      }, prefersReducedMotion() ? 400 : 2200);
    }

    const pending = timers.current;
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKey);
      window.clearInterval(idleCheck);
      window.clearTimeout(faultTimer);
      window.clearTimeout(portraitTimer);
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
      offMode();
      offModeQuery();
      document.documentElement.classList.remove('aegis-anarchy');
      signals.mode = 'idle';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // One remark per section once the visitor settles on it, sometimes an aside after.
  const active = useActiveSection(WATCHED);
  useEffect(() => {
    if (!active) return;
    signals.blinkAt = performance.now();
    const section = active as SectionId;
    if (live.current.docked) {
      // Docked, it narrates each section in the console, with what to try next.
      const key = `docked:${section}`;
      const id = window.setTimeout(() => {
        if (performance.now() < quietUntil.current || seen.current.has(key)) return;
        seen.current.add(key);
        const c = live.current.constants;
        say(
          remarkFor(section, c),
          contextChips(section, c.lang, c.experiences.map((e) => e.company.split(' (')[0]), c.projects.map((p) => p.title)),
        );
      }, 1400);
      return () => window.clearTimeout(id);
    }
    const blocked = () => live.current.panel !== 'closed' || performance.now() < quietUntil.current;
    if (seen.current.has(section)) return;
    const id = window.setTimeout(() => {
      if (blocked()) return;
      seen.current.add(section);
      writeSeen(seen.current);
      say(remarkFor(section, live.current.constants));
      const aside = asideFor(section, live.current.constants);
      if (!aside) return;
      later(() => {
        if (blocked() || seen.current.has(`aside:${section}`)) return;
        seen.current.add(`aside:${section}`);
        writeSeen(seen.current);
        lastAsideAt.current = performance.now();
        say(aside);
      }, 7500);
    }, 1400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, docked]);

  useEffect(() => {
    if (!caption || caption.leaving || captionHeld) return;
    const id = window.setTimeout(dismissCaption, 5600 + caption.text.length * 45);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caption, captionHeld]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [messages, busy, reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (live.current.docked) setDocked(false);
      else if (live.current.panel === 'open') closePanel(true);
      else if (caption) dismissCaption();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caption]);

  useEffect(() => {
    document.documentElement.classList.toggle('aegis-docked', docked && panel !== 'closed');
    return () => document.documentElement.classList.remove('aegis-docked');
  }, [docked, panel]);

  // On phones the on-screen keyboard shrinks the visual viewport; the console rides above it.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboard(inset > 80 ? { inset, height: vv.height } : null);
    };
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onResize);
    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onResize);
    };
  }, []);

  const openPanel = () => {
    if (caption) dismissCaption();
    setPanel('open');
    void loadNLU();
    if (messages.length === 0) {
      setMessages([{ id: nextId.current++, from: 'aegis', text: t.intro, fresh: true, suggest: true }]);
      transmit(t.intro);
    }
    // On touch screens, focusing would throw the keyboard over the intro.
    if (!window.matchMedia('(pointer: coarse)').matches) {
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    }
  };

  const closePanel = (returnFocus: boolean) => {
    if (live.current.docked) setDocked(false);
    stopListening.current?.();
    setPanel('closing');
    later(() => {
      setPanel('closed');
      // Reopening should not replay transmissions that were already read.
      setMessages((ms) => ms.map((m) => (m.fresh ? { ...m, fresh: false } : m)));
    }, prefersReducedMotion() ? 0 : 300);
    if (returnFocus) coreRef.current?.focus();
  };

  const markTool = (id: number, index: number, status: ToolStatus) =>
    setMessages((ms) =>
      ms.map((m) =>
        m.id === id && m.tools ? { ...m, tools: m.tools.map((tc, j) => (j === index ? { ...tc, status } : tc)) } : m,
      ),
    );

  const runTools = async (id: number, calls: ToolCall[]) => {
    let allOk = true;
    for (let i = 0; i < calls.length; i += 1) {
      const call = calls[i];
      if (call.name === 'openUrl' || call.name === 'setVoice') continue;
      if (call.name === 'scrollTo') {
        quietUntil.current = performance.now() + 4000;
        seen.current.add(call.section);
        writeSeen(seen.current);
      }
      const ok = await runTool(call, toolContext);
      allOk &&= ok;
      markTool(id, i, ok ? 'done' : 'failed');
    }
    return allOk;
  };

  // A button inside a reply: the visitor's press is the gesture audio needs.
  const runAction = (id: number, call: ToolCall) => {
    unlockAudio();
    let index = 0;
    setMessages((ms) =>
      ms.map((m) => {
        if (m.id !== id) return m;
        index = m.tools?.length ?? 0;
        return { ...m, tools: [...(m.tools ?? []), { call, status: 'pending' }] };
      }),
    );
    void runTool(call, toolContext).then((ok) => markTool(id, index, ok ? 'done' : 'failed'));
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    if (live.current.voiceOn) primeSpeech();
    setDraft('');
    setMessages((ms) => [...ms, { id: nextId.current++, from: 'you', text, fresh: true }]);
    setBusy(true);
    modeToken.current += 1;
    setMode('thinking');
    const startedAt = performance.now();

    const { reply, understanding } = await respond(text, {
      c: live.current.constants,
      state: dialog.current,
      voiceOn: live.current.voiceOn,
      modeOn: live.current.docked,
    });

    if (reply.clear) {
      dialog.current = {};
      setMessages([]);
      setBusy(false);
      setMode('idle');
      return;
    }

    // Tabs, audio and speech must start while the visitor's keypress still counts.
    const blocked = new Set<number>();
    reply.tools.forEach((call, i) => {
      if (call.name === 'openUrl') {
        const tab = window.open(call.href, '_blank');
        if (tab) tab.opener = null;
        else blocked.add(i);
      }
      if (call.name === 'playArpeggio') unlockAudio();
      if (call.name === 'setVoice') {
        if (call.on) primeSpeech();
        setVoice(call.on);
      }
    });
    // A blocked tab becomes a link the visitor can press.
    const links = [
      ...(reply.links ?? []),
      ...reply.tools.flatMap((call, i) => (call.name === 'openUrl' && blocked.has(i) ? [{ label: call.label, href: call.href }] : [])),
    ];

    // Thinking is real now, but a beat of it reads better than an instant answer.
    const think = prefersReducedMotion() ? 0 : Math.max(0, 420 + Math.min(500, text.length * 10) - (performance.now() - startedAt));
    later(() => {
      const docked = live.current.docked;
      const handOff =
        !docked &&
        (reply.handOff || (reply.tools.some((c) => c.name === 'scrollTo' || c.name === 'expandExperience') && window.matchMedia('(max-width: 640px)').matches));
      const id = pushAegis({
        text: reply.text,
        block: reply.block,
        links: links.length ? links : undefined,
        actions: reply.actions,
        suggestions: reply.suggestions,
        suggest: reply.suggest,
        tools: reply.tools.map((call, i) => ({
          call,
          status: call.name === 'setVoice' ? 'done' : call.name === 'openUrl' ? (blocked.has(i) ? 'failed' : 'done') : 'pending',
        })),
      });
      if (understanding) dialog.current.lastUnderstanding = understanding;
      transmit(reply.text, reply.spoken, reply.lang);
      // What follows waits for the line to be read, or heard.
      const reveal = Math.max(revealMs(reply.text), untilHeard());
      if (reply.hostile) {
        rageFor(3200);
        glitch();
      }

      later(async () => {
        setBusy(false);
        if (handOff) {
          quietUntil.current = performance.now() + 5000;
          closePanel(false);
          // The tour and the protocol narrate themselves; anything else is echoed.
          if (!reply.tools.some((c) => c.name === 'tour' || c.name === 'anarchy')) later(() => say(reply.text, undefined, { echo: true }), 500);
        }
        const ok = await runTools(id, reply.tools);
        if (reply.after) {
          await wait(untilHeard());
          const line = ok ? reply.after.ok : reply.after.fail;
          const spoken = ok ? reply.after.spokenOk : undefined;
          if (live.current.panel === 'closed' && !live.current.docked) say(line, undefined, { spoken });
          else {
            pushAegis({ text: line });
            transmit(line, spoken);
          }
        }
      }, handOff ? reveal + 500 : Math.min(reveal * 0.6, 900));
    }, think);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const toggleListening = () => {
    if (listening) {
      stopListening.current?.();
      return;
    }
    setListening(true);
    modeToken.current += 1;
    setMode('listening');
    stopListening.current = listen(
      constants.lang,
      (heard, final) => {
        setDraft(heard);
        if (final) send(heard);
      },
      () => {
        stopListening.current = null;
        setListening(false);
        if (signals.mode === 'listening') setMode('idle');
      },
    );
  };

  // Five pokes in quick succession and the eye objects.
  const onCoreClick = () => {
    const now = performance.now();
    pokes.current = [...pokes.current.filter((p) => now - p < 2500), now];
    if (pokes.current.length >= 5) {
      pokes.current = [];
      if (panel === 'open') closePanel(false);
      rageFor(2600);
      glitch();
      react('poked', true);
      return;
    }
    if (panel === 'open') closePanel(false);
    else openPanel();
  };

  const lastAegis = [...messages].reverse().find((m) => m.from === 'aegis' && !m.xray);
  const chips = lastAegis?.suggestions?.length ? lastAegis.suggestions : lastAegis?.suggest ? t.chips : [];
  const showChips = !busy && chips.length > 0;

  return (
    <>
      {panel !== 'closed' && (
        <S.Panel
          id="aegis-console"
          $closing={panel === 'closing'}
          $rage={rage}
          $docked={docked}
          data-keyboard={keyboard ? 'true' : undefined}
          style={
            keyboard
              ? ({ '--kb': `${keyboard.inset}px`, '--vvh': `${keyboard.height}px` } as CSSProperties)
              : undefined
          }
          aria-labelledby="aegis-title"
          role="dialog"
          aria-modal="false"
        >
          <S.Head>
            <Lens size={52} />
            <S.HeadText>
              <S.Title id="aegis-title">{t.title}</S.Title>
              <S.Expansion>{t.expansion}</S.Expansion>
              <S.State $mode={mode} $rage={rage}>
                {rage ? t.override : t.status[mode]}
              </S.State>
            </S.HeadText>
            <S.IconButton
              type="button"
              onClick={() => setDocked(!docked)}
              aria-pressed={docked}
              aria-label={docked ? t.modeOff : t.modeOn}
              title={docked ? t.modeOff : t.modeOn}
              $active={docked}
              className="aegis-mode-toggle"
            >
              <FiSidebar aria-hidden="true" />
            </S.IconButton>
            {canSpeak && (
              <S.IconButton
                type="button"
                onClick={() => {
                  if (!voiceOn) primeSpeech();
                  setVoice(!voiceOn);
                }}
                aria-pressed={voiceOn}
                aria-label={voiceOn ? t.voiceOff : t.voiceOn}
                title={voiceOn ? t.voiceOff : t.voiceOn}
                $active={voiceOn}
              >
                {voiceOn ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
              </S.IconButton>
            )}
            <S.IconButton
              type="button"
              onClick={() => closePanel(true)}
              aria-label={docked ? t.modeOff : t.close}
              title={docked ? t.modeOff : t.close}
            >
              <FiX aria-hidden="true" />
            </S.IconButton>
          </S.Head>

          <S.Log ref={logRef} role="log" aria-live="polite" aria-label={t.transcript}>
            {messages.map((m) =>
              m.from === 'you' ? (
                <S.YouLine key={m.id}>{m.text}</S.YouLine>
              ) : (
                <S.AegisLine key={m.id}>
                  {m.xray && <XRay u={m.xray} lang={constants.lang} />}
                  {m.text && <Transmission text={m.text} animate={m.fresh && !reduced} />}
                  {!!(m.block || m.tools?.length || m.links?.length || m.actions?.length) && (
                    <S.Late style={{ animationDelay: m.fresh && !reduced ? `${revealMs(m.text) * 0.55}ms` : '0ms' }}>
                      {m.block && <S.Block>{m.block}</S.Block>}
                      {!!m.tools?.length && (
                        <S.Tools>
                          {m.tools.map((tc, i) => (
                            <S.Tool key={i} $status={tc.status}>
                              <FiCornerDownRight aria-hidden="true" />
                              <span className="sig">{signature(tc.call)}</span>
                              {tc.status === 'pending' && <span className="spinner" aria-hidden="true" />}
                              {tc.status === 'done' && <FiCheck aria-label={t.toolDone} />}
                              {tc.status === 'failed' && <FiAlertTriangle aria-label={t.toolFailed} />}
                            </S.Tool>
                          ))}
                        </S.Tools>
                      )}
                      {!!(m.links?.length || m.actions?.length) && (
                        <S.Links>
                          {m.actions?.map((a) => (
                            <S.Pill as="button" type="button" key={a.label} onClick={() => runAction(m.id, a.call)}>
                              <FiPlay aria-hidden="true" />
                              {a.label}
                            </S.Pill>
                          ))}
                          {m.links?.map((l) => (
                            <S.Pill key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                              {l.label}
                              <FiArrowUpRight aria-hidden="true" />
                            </S.Pill>
                          ))}
                        </S.Links>
                      )}
                    </S.Late>
                  )}
                </S.AegisLine>
              ),
            )}
            {busy && mode === 'thinking' && (
              <S.Thinking>
                {t.thinking}
                <span aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </S.Thinking>
            )}
          </S.Log>

          <div>
            {showChips && (
              <S.Chips role="group" aria-label={t.suggestions}>
                {chips.map((chip, i) => (
                  <S.Chip
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    style={{ animationDelay: reduced ? '0ms' : `${revealMs(lastAegis?.text ?? '') * 0.5 + i * 60}ms` }}
                  >
                    {chip}
                  </S.Chip>
                ))}
              </S.Chips>
            )}
            <S.Composer onSubmit={onSubmit}>
              <S.Field $mic={canListen}>
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={listening ? t.status.listening : t.placeholder}
                  aria-label={t.inputLabel}
                  autoComplete="off"
                  enterKeyHint="send"
                  maxLength={300}
                />
                {canListen && (
                  <S.Mic
                    type="button"
                    onClick={toggleListening}
                    $on={listening}
                    aria-pressed={listening}
                    aria-label={listening ? t.micStop : t.micStart}
                    title={listening ? t.micStop : t.micStart}
                  >
                    {listening ? <FiSquare aria-hidden="true" /> : <FiMic aria-hidden="true" />}
                  </S.Mic>
                )}
                <S.Send type="submit" disabled={!draft.trim() || busy} aria-label={t.send}>
                  <FiArrowUp aria-hidden="true" />
                </S.Send>
              </S.Field>
              <S.Footnote>{t.footnote}</S.Footnote>
            </S.Composer>
          </div>
        </S.Panel>
      )}

      <S.Dock hidden={docked}>
        {caption && panel === 'closed' && (
          <S.Caption
            key={caption.id}
            $leaving={caption.leaving}
            $rage={rage}
            role="status"
            onMouseEnter={() => setCaptionHeld(true)}
            onMouseLeave={() => setCaptionHeld(false)}
            onFocus={() => setCaptionHeld(true)}
            onBlur={() => setCaptionHeld(false)}
          >
            <S.CaptionBody type="button" onClick={openPanel} title={t.reply}>
              <S.Speaker>A.E.G.I.S.</S.Speaker>
              <S.Spoken>
                <Transmission text={caption.text} animate={!reduced} />
              </S.Spoken>
            </S.CaptionBody>
            <S.IconButton type="button" onClick={dismissCaption} aria-label={t.dismiss}>
              <FiX aria-hidden="true" />
            </S.IconButton>
          </S.Caption>
        )}
        <S.Core
          ref={coreRef}
          type="button"
          $mode={mode}
          $rage={rage}
          aria-label={panel === 'open' ? t.close : t.open}
          aria-expanded={panel === 'open'}
          aria-controls="aegis-console"
          onClick={onCoreClick}
        >
          <Lens size={68} />
        </S.Core>
      </S.Dock>
    </>
  );
};

export default Aegis;
