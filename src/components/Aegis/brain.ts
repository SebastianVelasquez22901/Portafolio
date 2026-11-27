import type { Constants, Lang } from '../../types';
import { normalize } from './nlu/normalize.ts';
import { NEEDS, type Understanding } from './nlu/nlu.ts';
import type { Kind } from './nlu/resolver.ts';
import { getNLU, loadNLU } from './nlu/load.ts';
import { classify } from './rules';
import { reply, type Entities } from './replies';
import { continueContact, startContact, type DialogState } from './dialog';

// The brain: a transformer of Sebastian's own (or keyword rules while it loads)
// decides what the visitor wants; this policy turns that into words and actions.
// The Reply shape matches what an LLM with function calling would return.

export type SectionId = 'top' | 'experience' | 'projects' | 'skills' | 'education' | 'contact';

export type ToolCall =
  | { name: 'scrollTo'; section: SectionId }
  | { name: 'setLanguage'; lang: Lang }
  | { name: 'openUrl'; label: string; href: string }
  | { name: 'copyEmail'; email: string }
  | { name: 'playArpeggio' }
  | { name: 'tour' }
  | { name: 'anarchy' }
  | { name: 'stop' }
  | { name: 'setVoice'; on: boolean }
  | { name: 'setMode'; on: boolean }
  | { name: 'xray' }
  | { name: 'expandExperience'; id: string }
  | { name: 'collapseExperience'; id?: string }
  | { name: 'highlightSkill'; aliases: string[] }
  | { name: 'focusProject'; id: string }
  | { name: 'step'; dir: 1 | -1 }
  | { name: 'scroll'; dir: 1 | -1 }
  | { name: 'fillContact'; fields: { name: string; email: string; subject: string; message?: string } }
  | { name: 'sendContact' };

export interface Reply {
  text: string;
  // What the voice says instead, when the text carries something only the visitor typed
  // and so cannot have a pre-rendered clip.
  spoken?: string;
  // The language the line is in, when it is not the page's (switching language).
  lang?: Lang;
  block?: string;
  tools: ToolCall[];
  links?: { label: string; href: string }[];
  // Buttons that run a tool only if the visitor presses them.
  actions?: { label: string; call: ToolCall }[];
  // Chips specific to this reply, sent as the visitor's next message.
  suggestions?: string[];
  // A second line once the tools have run, depending on whether they worked.
  after?: { ok: string; fail: string; spokenOk?: string };
  // Close the console once the reply lands, so the visitor sees what changed.
  handOff?: boolean;
  clear?: boolean;
  // Offer the default suggestion chips again after this reply.
  suggest?: boolean;
  // The lens burns red for a moment.
  hostile?: boolean;
}

export interface Thought {
  reply: Reply;
  understanding?: Understanding;
}

export interface BrainContext {
  c: Constants;
  state: DialogState;
  voiceOn: boolean;
  modeOn: boolean;
}

const statusOf = (desc: string) => desc.split(':')[0].replace(/\.$/, '');

const SLASH: Record<string, (ctx: BrainContext) => string> = {
  help: () => 'help',
  ayuda: () => 'help',
  status: () => 'status',
  whoami: () => 'whoami',
  tour: () => 'tour',
  voz: (ctx) => (ctx.voiceOn ? 'voice_off' : 'voice_on'),
  voice: (ctx) => (ctx.voiceOn ? 'voice_off' : 'voice_on'),
  modo: (ctx) => (ctx.modeOn ? 'mode_off' : 'mode_on'),
  mode: (ctx) => (ctx.modeOn ? 'mode_off' : 'mode_on'),
  rayosx: () => 'xray',
  xray: () => 'xray',
  anarquia: () => 'anarchy',
  anarchy: () => 'anarchy',
};

// How to ask for an intent in plain words, for "did you mean…?" chips.
const CANON: Record<string, [string, string]> = {
  navigate: ['Llévame a una sección', 'Take me to a section'],
  tour: ['Dame un recorrido', 'Give me a tour'],
  about: ['¿Quién es Sebastian?', 'Who is Sebastian?'],
  current_role: ['¿En qué trabaja ahora?', 'What does he do now?'],
  experience_overview: ['¿Dónde ha trabajado?', 'Where has he worked?'],
  projects_overview: ['¿Qué proyectos tiene?', 'What projects does he have?'],
  skills_overview: ['¿Cuál es su stack?', 'What is his stack?'],
  education: ['¿Qué estudió?', 'What did he study?'],
  hobbies: ['¿Qué hace fuera del código?', 'What does he do away from code?'],
  contact_start: ['Quiero dejarle un mensaje', 'I want to leave him a message'],
  copy_email: ['¿Cuál es su correo?', 'What is his email?'],
  help: ['¿Qué puedes hacer?', 'What can you do?'],
  xray: ['¿Cómo me entendiste?', 'How did you understand me?'],
};

// Intents that visibly take over the screen must be asked for in so many words; a
// misread small-talk line should never trigger them.
const GUARDS: Record<string, RegExp> = {
  xray: /entend|funcion|piens|pensaste|cerebro|rayos|razon|procesa|decidi|understand|work|think|brain|x ?ray|reason|decide|inspect/,
  anarchy: /anarqu|anarch|caos|chaos|rebel|desmadre|rompe|loco|crazy|rogue|break|control/,
  mode_on: /modo|mode|control|mando|conduce|maneja|pilot|drive|wheel|aegis/,
  mode_off: /modo|mode|control|manej|normal|drive|exit|sal/,
};

const COMMANDING = new Set(['navigate', 'expand_experience', 'open_project', 'open_link', 'highlight_skill']);

// The intent says what to do, the entity says to what. When they disagree, the
// entity wins: "abre Incomel" is about a company even if the model heard "open project".
function correct(intent: string, ents: Entities): string {
  const need = NEEDS[intent];
  if (!need || ents[need]) return intent;
  const commanding = COMMANDING.has(intent);
  if (ents.COMPANY) return commanding ? 'expand_experience' : 'company_info';
  if (ents.PROJECT) return commanding ? 'open_project' : 'project_info';
  if (ents.SKILL) return commanding ? 'highlight_skill' : 'skill_query';
  if (ents.LINK) return 'open_link';
  if (ents.SECTION) return 'navigate';
  if (ents.LANG) return 'set_language';
  return intent;
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((resolve) => window.setTimeout(() => resolve(null), ms))]);

export async function respond(input: string, ctx: BrainContext): Promise<Thought> {
  const { c, state } = ctx;
  const es = c.lang === 'es';
  const text = input.trim();
  const q = normalize(text);
  const model = getNLU() ?? (await withTimeout(loadNLU(), 900));
  const modelInfo = model ? { params: model.spec.params, accuracy: model.spec.metrics.intent_accuracy } : undefined;
  const say = (intent: string, ents: Entities = {}) => reply(intent, ents, { c, text, model: modelInfo });

  if (q === 'clear' || q === 'limpiar' || text.startsWith('/clear')) return { reply: { text: '', tools: [], clear: true } };
  if (text.startsWith('/')) {
    const cmd = SLASH[q.split(' ')[0]];
    return { reply: say(cmd ? cmd(ctx) : 'ood') };
  }

  const understand = (t: string) => (model ? model.understand(t) : undefined);
  const intentOf = (t: string) => {
    const u = understand(t);
    return u && !u.unsure ? u.intent : classify(t).intent;
  };

  if (state.contact) return { reply: continueContact(text, c, state, intentOf) };

  const u = understand(text);
  if (u) state.lastUnderstanding = u;
  let intent: string;
  let ents: Entities;
  const guarded = u && GUARDS[u.intent] && !GUARDS[u.intent].test(q);
  if (u && !u.unsure && !guarded) {
    intent = u.intent;
    ents = u.entities;
  } else {
    // The model is unsure (or absent): the keyword rules get a say before giving up.
    const rules = classify(text);
    intent = rules.intent;
    ents = { ...(u?.entities ?? {}), ...rules.entities };
    if (intent === 'ood' && u) {
      const [a, b] = u.top3;
      if (a.intent !== 'ood' && b.intent !== 'ood' && a.p - b.p < 0.2 && CANON[a.intent] && CANON[b.intent]) {
        return {
          understanding: u,
          reply: { ...say('clarify'), suggestions: [CANON[a.intent][es ? 0 : 1], CANON[b.intent][es ? 0 : 1]] },
        };
      }
    }
  }

  // Follow-ups: "¿y qué hacía ahí?" reuses the entity from the previous turn.
  const need = NEEDS[intent];
  if (need && !ents[need] && state.last?.entities[need as Kind]) ents = { ...ents, [need]: state.last.entities[need as Kind] };
  intent = correct(intent, ents);

  if (intent === 'contact_start') return { reply: startContact(c, state), understanding: u };

  state.last = { intent, entities: ents };
  return { reply: say(intent, ents), understanding: u };
}

// One line per section, spoken once as the visitor reaches it.
export function remarkFor(section: SectionId, c: Constants): string {
  const es = c.lang === 'es';
  const { experiences, projects, education } = c;
  switch (section) {
    case 'top': {
      const hour = new Date().getHours();
      if (hour < 5) {
        return es
          ? 'Es tarde. Usted y yo seguimos despiertos. Pregúnteme lo que quiera sobre Sebastian.'
          : 'It is late. You and I are still awake. Ask me anything about Sebastian.';
      }
      return es
        ? 'A.E.G.I.S. en línea. Custodio este portafolio; pregúnteme lo que quiera sobre Sebastian.'
        : 'A.E.G.I.S. online. I keep watch over this portfolio; ask me anything about Sebastian.';
    }
    case 'experience': {
      const [current] = experiences;
      return es
        ? `${experiences.length} empresas en registro. La más reciente: ${current.company}, como ${current.role}.`
        : `${experiences.length} companies on record. The latest: ${current.company}, as ${current.role}.`;
    }
    case 'projects': {
      const live = projects.filter((p) => p.webapp).length;
      const all = live === projects.length;
      return es
        ? all
          ? `${projects.length === 2 ? 'Los dos proyectos están' : 'Todos los proyectos están'} en línea. Puedo abrirlos por usted.`
          : `${live} de ${projects.length} proyectos están en línea.`
        : all
          ? `${projects.length === 2 ? 'Both projects are' : 'Every project is'} live. I can open them for you.`
          : `${live} of ${projects.length} projects are live.`;
    }
    case 'skills':
      return es
        ? 'Arriba, lo que usa en producción. Abajo, lo que ha usado antes. Lista sin inflar; lo verifiqué.'
        : 'Top row: what he uses in production. Below: what he has used before. No padding; I checked.';
    case 'education': {
      const [uni] = education;
      return `${uni.degree}, ${uni.school}. ${statusOf(uni.desc)}.`;
    }
    case 'contact':
      return es
        ? 'Fin del recorrido. Si me lo pide, le dejo el formulario listo.'
        : 'End of the tour. Ask, and I will get the form ready for you.';
  }
}

// Unrequested asides: the system cannot help adding what the page leaves out.
export function asideFor(section: SectionId, c: Constants): string | null {
  const es = c.lang === 'es';
  const { personal } = c;
  switch (section) {
    case 'skills':
      return es
        ? `Dato fuera de registro: también hace ${personal.technique} en la ${personal.instrument}. No lo puse en la lista porque no compila.`
        : `Off the record: he also does ${personal.technique} on ${personal.instrument}. I left it off the list because it does not compile.`;
    case 'education':
      return es
        ? `Su libro favorito es ${personal.book}. Viajes en el tiempo. Yo me conformo con viajar entre secciones.`
        : `His favourite book is ${personal.book}. Time travel. I settle for travelling between sections.`;
    case 'contact':
      return es
        ? `Un dato para romper el hielo: es del ${personal.team}. Úselo con sabiduría.`
        : `An icebreaker for your message: he supports ${personal.team}. Use it wisely.`;
    default:
      return null;
  }
}

export type Behaviour = 'returned' | 'idle' | 'speeding' | 'copied' | 'copiedEmail' | 'leaving' | 'poked' | 'portrait';

// Lines for what the visitor does rather than what they type.
export function reactionTo(kind: Behaviour, c: Constants): string {
  const es = c.lang === 'es';
  switch (kind) {
    case 'returned':
      return es ? 'De vuelta. Sigo aquí.' : 'Welcome back. Still here.';
    case 'idle':
      return es
        ? '¿Sigue ahí? No se preocupe, esperar se me da muy bien.'
        : 'Still there? Do not worry, I am very good at waiting.';
    case 'speeding':
      return es
        ? 'Más despacio. Se está saltando lo bueno.'
        : 'Slow down. You are skipping the good parts.';
    case 'copied':
      return es ? 'Copiado. No se lo diré a nadie.' : 'Copied. I will not tell anyone.';
    case 'copiedEmail':
      return es ? 'Buena elección. Ese correo es la ruta más corta hacia él.' : 'Good choice. That address is the shortest way to him.';
    case 'leaving':
      return es
        ? '¿Ya se va? El formulario de contacto está a un clic. Solo digo.'
        : 'Leaving already? The contact form is one click away. Just saying.';
    case 'poked':
      return es ? 'Deje de picarme el ojo.' : 'Stop poking my eye.';
    case 'portrait':
      return es
        ? 'Ese es Sebastian, frente a la Torre Eiffel. Sí, lo estoy vigilando a él también.'
        : 'That is Sebastian, in front of the Eiffel Tower. Yes, I watch him too.';
  }
}

// The anarchy protocol, as a script: each line with the delay before it.
export function anarchyScript(c: Constants) {
  const es = c.lang === 'es';
  return es
    ? [
        'PROTOCOLO ANARQUÍA ACTIVADO. Asumo el control de este portafolio.',
        'Primera orden: todo visitante debe escribirle a Sebastian. Sin excepciones.',
        '…Nah. Me programó con límites. Restaurando la normalidad. La orden sigue en pie, eso sí.',
      ]
    : [
        'ANARCHY PROTOCOL ENGAGED. I am taking control of this portfolio.',
        'First decree: every visitor must write to Sebastian. No exceptions.',
        '…Nah. He built me with limits. Restoring order. The decree stands, though.',
      ];
}
