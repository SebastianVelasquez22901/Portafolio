// Understanding a sentence: normalise → BPE → transformer → intent + entities.
// Pure (no fetching), so the same code runs in the browser and in scripts/parity.mjs.
import { words } from './normalize.ts';
import { BPE } from './tokenizer.ts';
import { forward, type Config, type Tensors } from './transformer.ts';
import { resolve, scan, spans, type EntityCatalog, type Kind } from './resolver.ts';

export interface ModelSpec {
  config: Config;
  vocab: string[];
  merges: [string, string][];
  intents: string[];
  tags: string[];
  threshold: number;
  entities: EntityCatalog;
  layout: Record<string, { offset: number; shape: number[]; dtype: 'i8' | 'f32' }>;
  metrics: Record<string, number>;
  params: number;
  bytes: number;
}

export interface Understanding {
  text: string;
  intent: string;
  confidence: number;
  // Below the calibrated threshold, or the model said "out of domain".
  unsure: boolean;
  top3: { intent: string; p: number }[];
  entities: Partial<Record<Kind, string>>;
  // For the X-ray view: BPE pieces, attention from [CLS], per-word tags.
  pieces: string[];
  attention: number[];
  words: string[];
  tags: string[];
  ms: number;
}

// Which entity each intent needs; if the tagger misses it, the sentence is scanned.
export const NEEDS: Partial<Record<string, Kind>> = {
  navigate: 'SECTION',
  expand_experience: 'COMPANY',
  collapse_experience: 'COMPANY',
  company_info: 'COMPANY',
  open_project: 'PROJECT',
  project_info: 'PROJECT',
  highlight_skill: 'SKILL',
  skill_query: 'SKILL',
  set_language: 'LANG',
  open_link: 'LINK',
};

// int8 rows × per-row float scale → float32, done once at load.
export function loadTensors(spec: ModelSpec, buffer: ArrayBuffer): Tensors {
  const tensors: Tensors = new Map();
  for (const [name, entry] of Object.entries(spec.layout)) {
    if (name.endsWith('.scale')) continue;
    const size = entry.shape.reduce((a, b) => a * b, 1);
    if (entry.dtype === 'f32') {
      tensors.set(name, new Float32Array(buffer.slice(entry.offset, entry.offset + size * 4)));
      continue;
    }
    const q = new Int8Array(buffer, entry.offset, size);
    const s = spec.layout[`${name}.scale`];
    const scale = new Float32Array(buffer.slice(s.offset, s.offset + s.shape[0] * 4));
    const cols = entry.shape[1];
    const out = new Float32Array(size);
    for (let i = 0; i < size; i += 1) out[i] = q[i] * scale[Math.floor(i / cols)];
    tensors.set(name, out);
  }
  return tensors;
}

const softmax = (logits: Float32Array) => {
  const max = Math.max(...logits);
  const exps = Array.from(logits, (v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
};

export function createNLU(spec: ModelSpec, buffer: ArrayBuffer) {
  const tensors = loadTensors(spec, buffer);
  const bpe = new BPE(spec.vocab, spec.merges);
  const maxTokens = spec.config.max_len - 1;

  function run(text: string) {
    const ws = words(text);
    const enc = bpe.encodeWords(ws);
    const ids = [bpe.cls, ...enc.ids.slice(0, maxTokens)];
    const owners = [-1, ...enc.owners.slice(0, maxTokens)];
    const pieces = ['[CLS]', ...enc.pieces.slice(0, maxTokens)];
    return { ws, ids, owners, pieces, out: forward(ids, spec.config, tensors) };
  }

  function understand(text: string): Understanding {
    const t0 = performance.now();
    const { ws, owners, pieces, out } = run(text);
    const probs = softmax(out.intentLogits);
    const order = probs.map((p, i) => [p, i] as const).sort((a, b) => b[0] - a[0]);
    const intent = spec.intents[order[0][1]];
    const confidence = order[0][0];

    // Each word takes the tag predicted for its first token.
    const tags = ws.map(() => 'O');
    const seen = new Set<number>();
    owners.forEach((o, i) => {
      if (o < 0 || seen.has(o)) return;
      seen.add(o);
      const row = out.tagLogits[i];
      let best = 0;
      for (let k = 1; k < row.length; k += 1) if (row[k] > row[best]) best = k;
      tags[o] = spec.tags[best];
    });

    const entities: Partial<Record<Kind, string>> = {};
    for (const [kind, span] of spans(ws, tags)) {
      const id = resolve(spec.entities, kind, span);
      if (id && !entities[kind]) entities[kind] = id;
    }
    const need = NEEDS[intent];
    if (need && !entities[need]) {
      const found = scan(spec.entities, need, ws);
      if (found) entities[need] = found;
    }

    return {
      text,
      intent,
      confidence,
      unsure: intent === 'ood' || confidence < spec.threshold,
      top3: order.slice(0, 3).map(([p, i]) => ({ intent: spec.intents[i], p })),
      entities,
      pieces: pieces.map((p) => p.replace('</w>', '')),
      attention: Array.from(out.clsAttention),
      words: ws,
      tags,
      ms: performance.now() - t0,
    };
  }

  // Raw logits for the parity check against PyTorch.
  const logits = (text: string) => {
    const { out } = run(text);
    return { intent: Array.from(out.intentLogits), tags: out.tagLogits.map((r) => Array.from(r)) };
  };

  return { understand, logits, spec, catalog: spec.entities };
}

export type NLU = ReturnType<typeof createNLU>;
