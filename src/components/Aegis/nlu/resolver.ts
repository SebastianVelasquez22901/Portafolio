// Port of aegis-model/resolver.py: tagged words → a real entity id, tolerant of typos.
import { normalize } from './normalize.ts';

export type Kind = 'SECTION' | 'COMPANY' | 'PROJECT' | 'SKILL' | 'LANG' | 'LINK';
export type EntityCatalog = Record<Kind, Record<string, string[]>>;

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) {
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    prev = cur;
  }
  return prev[b.length];
}

const similarity = (a: string, b: string) => (!a || !b ? 0 : 1 - editDistance(a, b) / Math.max(a.length, b.length));

export function resolve(catalog: EntityCatalog, kind: Kind, text: string, threshold = 0.75): string | null {
  const norm = normalize(text);
  let best: string | null = null;
  let bestScore = 0;
  for (const [id, aliases] of Object.entries(catalog[kind])) {
    for (const alias of aliases) {
      const score = similarity(norm, normalize(alias));
      if (score > bestScore) {
        best = id;
        bestScore = score;
      }
    }
  }
  return bestScore >= threshold ? best : null;
}

// Longest alias that appears as whole words in the sentence.
export function scan(catalog: EntityCatalog, kind: Kind, ws: string[]): string | null {
  const padded = ` ${ws.join(' ')} `;
  let best: string | null = null;
  let bestLen = 0;
  for (const [id, aliases] of Object.entries(catalog[kind])) {
    for (const alias of aliases) {
      const a = normalize(alias);
      if (a.length > bestLen && padded.includes(` ${a} `)) {
        best = id;
        bestLen = a.length;
      }
    }
  }
  return best;
}

export function spans(ws: string[], tags: string[]): [Kind, string][] {
  const out: [Kind, string][] = [];
  let kind: Kind | null = null;
  let buf: string[] = [];
  const flush = () => {
    if (kind) out.push([kind, buf.join(' ')]);
  };
  ws.forEach((w, i) => {
    const t = tags[i];
    if (t.startsWith('B-') || (t.startsWith('I-') && kind !== t.slice(2))) {
      flush();
      kind = t.slice(2) as Kind;
      buf = [w];
    } else if (t.startsWith('I-')) {
      buf.push(w);
    } else {
      flush();
      kind = null;
      buf = [];
    }
  });
  flush();
  return out;
}
