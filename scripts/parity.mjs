// Checks that the browser's hand-written forward pass computes what PyTorch computed.
// Run: node scripts/parity.mjs   (after aegis-model/export.py)
import { readFileSync } from 'node:fs';
import { createNLU } from '../src/components/Aegis/nlu/nlu.ts';

const root = new URL('../', import.meta.url);
const spec = JSON.parse(readFileSync(new URL('src/components/Aegis/model/model.json', root), 'utf8'));
const bin = readFileSync(new URL('src/components/Aegis/model/model.bin', root));
const buffer = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
const golden = JSON.parse(readFileSync(new URL('aegis-model/artifacts/golden.json', root), 'utf8'));

const nlu = createNLU(spec, buffer);
let worst = 0;
let ok = true;
for (const g of golden) {
  const got = nlu.logits(g.text);
  const diffs = [
    ...got.intent.map((v, i) => Math.abs(v - g.intent_logits[i])),
    ...got.tags.flatMap((row, i) => row.map((v, k) => Math.abs(v - g.tag_logits[i][k]))),
  ];
  const max = Math.max(...diffs);
  worst = Math.max(worst, max);
  const intent = nlu.understand(g.text).intent;
  const pass = max < 1e-3 && intent === g.intent;
  ok &&= pass;
  console.log(`${pass ? 'ok ' : 'FAIL'}  max|Δ| ${max.toExponential(2)}  ${intent.padEnd(20)} ${g.text}`);
}

const t0 = performance.now();
for (let i = 0; i < 200; i += 1) nlu.understand('quiero ver los proyectos de sebastian por favor');
console.log(`\nworst |Δ| ${worst.toExponential(2)} · ${((performance.now() - t0) / 200).toFixed(2)} ms per sentence`);
process.exit(ok ? 0 : 1);
