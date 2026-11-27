import { useEffect, useRef } from 'react';
import { normalize } from './nlu/normalize.ts';

// How A.E.G.I.S. operates the page: sections register handlers for named commands
// and keep their own state; A.E.G.I.S. only asks. No reaching into the DOM.

type Handler = (payload: Record<string, unknown>) => unknown;

const handlers = new Map<string, Set<Handler>>();

export function onCommand(name: string, handler: Handler) {
  if (!handlers.has(name)) handlers.set(name, new Set());
  handlers.get(name)!.add(handler);
  return () => {
    handlers.get(name)?.delete(handler);
  };
}

// Every registered handler runs; their non-empty answers come back.
export async function command(name: string, payload: Record<string, unknown> = {}) {
  const results = await Promise.all([...(handlers.get(name) ?? [])].map((h) => h(payload)));
  return results.filter((r) => r !== undefined && r !== null && r !== false);
}

export function useAegisCommand(name: string, handler: Handler) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => onCommand(name, (payload) => latest.current(payload)), [name]);
}

// Same ids as scripts/export-knowledge.ts, so the model's entities match the page.
export const slug = (s: string) =>
  normalize(s.split(' (')[0])
    .replace(/ /g, '-')
    .replace(/^-|-$/g, '');

// Briefly outline what A.E.G.I.S. just touched, so the visitor sees it act.
export function mark(el: Element | null, scroll = true) {
  if (!el) return;
  if (scroll) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('aegis-mark');
  // Restart the animation if the same element is marked twice in a row.
  void (el as HTMLElement).offsetWidth;
  el.classList.add('aegis-mark');
  window.setTimeout(() => el.classList.remove('aegis-mark'), 2400);
}
