import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import type { Lang } from '../../types';
import type { SectionId, ToolCall } from './brain';
import { command } from './bridge';
import { playArpeggio } from './guitar';

// The functions A.E.G.I.S. can call on the page. Each resolves to true when it did
// what it says, so the console can mark the call as done or failed.

const ORDER: SectionId[] = ['top', 'experience', 'projects', 'skills', 'education', 'contact'];

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

// An amber scan line sweeps the section A.E.G.I.S. just brought into view.
function scan(el: HTMLElement) {
  if (prefersReducedMotion()) return;
  const sweep = document.createElement('div');
  sweep.className = 'aegis-scan';
  sweep.setAttribute('aria-hidden', 'true');
  el.appendChild(sweep);
  window.setTimeout(() => sweep.remove(), 1800);
}

export async function scrollTo(section: SectionId) {
  const el = document.getElementById(section);
  if (!el) return false;
  const reduced = prefersReducedMotion();
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  await wait(reduced ? 0 : 700);
  scan(el);
  return true;
}

// The section whose top is nearest above the middle of the screen.
function currentSection(): SectionId {
  const middle = window.innerHeight * 0.4;
  let current: SectionId = 'top';
  for (const id of ORDER) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= middle) current = id;
  }
  return current;
}

async function copyEmail(email: string) {
  try {
    await navigator.clipboard.writeText(email);
    return true;
  } catch {
    return false;
  }
}

const any = (results: unknown[]) => results.length > 0;

// Tools that act on A.E.G.I.S. itself rather than the page are handed back to it.
export interface ToolContext {
  setLang: (lang: Lang) => void;
  setVoice: (on: boolean) => void;
  setMode: (on: boolean) => void;
  tour: () => void;
  anarchy: () => void;
  stop: () => void;
  xray: () => boolean;
}

export async function runTool(call: ToolCall, ctx: ToolContext): Promise<boolean> {
  switch (call.name) {
    case 'scrollTo':
      return scrollTo(call.section);
    case 'step': {
      const i = ORDER.indexOf(currentSection());
      const next = ORDER[Math.max(0, Math.min(ORDER.length - 1, i + call.dir))];
      return scrollTo(next);
    }
    case 'scroll':
      window.scrollBy({ top: call.dir * window.innerHeight * 0.6, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return true;
    case 'setLanguage':
      ctx.setLang(call.lang);
      return true;
    case 'copyEmail':
      return copyEmail(call.email);
    case 'openUrl':
      // Opened in the visitor's own click or keypress; popup blockers require it.
      return true;
    case 'playArpeggio':
      return playArpeggio();
    case 'setVoice':
      ctx.setVoice(call.on);
      return true;
    case 'setMode':
      ctx.setMode(call.on);
      return true;
    case 'tour':
      ctx.tour();
      return true;
    case 'anarchy':
      ctx.anarchy();
      return true;
    case 'stop':
      ctx.stop();
      return true;
    case 'xray':
      return ctx.xray();
    case 'expandExperience':
      await scrollTo('experience');
      return any(await command('experience.expand', { id: call.id }));
    case 'collapseExperience':
      return any(await command('experience.collapse', { id: call.id }));
    case 'highlightSkill':
      return any(await command('skills.highlight', { aliases: call.aliases }));
    case 'focusProject':
      return any(await command('projects.focus', { id: call.id }));
    case 'fillContact':
      await wait(prefersReducedMotion() ? 0 : 300);
      return any(await command('contact.fill', call.fields));
    case 'sendContact': {
      const [result] = (await command('contact.send')) as { ok: boolean }[];
      return Boolean(result?.ok);
    }
  }
}

// How a call reads in the transcript, written as the function call it is.
export function signature(call: ToolCall): string {
  switch (call.name) {
    case 'scrollTo':
      return `scrollTo("${call.section}")`;
    case 'step':
      return `section.${call.dir > 0 ? 'next' : 'previous'}()`;
    case 'scroll':
      return `scroll(${call.dir > 0 ? 'down' : 'up'})`;
    case 'setLanguage':
      return `setLanguage("${call.lang}")`;
    case 'openUrl':
      return `open("${call.label}")`;
    case 'copyEmail':
      return 'copyToClipboard(email)';
    case 'playArpeggio':
      return 'guitar.sweep("Am")';
    case 'setVoice':
      return `voice.${call.on ? 'enable' : 'disable'}()`;
    case 'setMode':
      return `mode.${call.on ? 'engage' : 'release'}()`;
    case 'tour':
      return 'tour.start()';
    case 'anarchy':
      return 'protocol.anarchy()';
    case 'stop':
      return 'halt()';
    case 'xray':
      return 'nlu.inspect(last)';
    case 'expandExperience':
      return `experience.expand("${call.id}")`;
    case 'collapseExperience':
      return `experience.collapse(${call.id ? `"${call.id}"` : ''})`;
    case 'highlightSkill':
      return `skills.highlight("${call.aliases[0]}")`;
    case 'focusProject':
      return `projects.focus("${call.id}")`;
    case 'fillContact':
      return 'contact.fill({ name, email, subject, message })';
    case 'sendContact':
      return 'contact.send()';
  }
}
