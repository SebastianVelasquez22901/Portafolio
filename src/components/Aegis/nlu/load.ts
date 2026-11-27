import specUrl from '../model/model.json?url';
import binUrl from '../model/model.bin?url';
import type { ModelSpec, NLU } from './nlu.ts';

// The model downloads after the page is idle or when the console opens, whichever
// comes first, and never blocks the first render. Until then the keyword rules answer.

let nlu: NLU | null = null;
let pending: Promise<NLU | null> | null = null;

export const getNLU = () => nlu;

export function loadNLU(): Promise<NLU | null> {
  pending ??= (async () => {
    try {
      const [{ createNLU }, spec, buffer] = await Promise.all([
        import('./nlu.ts'),
        fetch(specUrl).then((r) => r.json() as Promise<ModelSpec>),
        fetch(binUrl).then((r) => r.arrayBuffer()),
      ]);
      nlu = createNLU(spec, buffer);
      return nlu;
    } catch {
      // Network or decoding failure: A.E.G.I.S. keeps working on rules.
      return null;
    }
  })();
  return pending;
}

export function loadWhenIdle() {
  const start = () => void loadNLU();
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(start, { timeout: 4000 });
  else window.setTimeout(start, 2500);
}
