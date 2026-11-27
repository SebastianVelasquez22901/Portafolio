// Lists every line A.E.G.I.S. can say aloud, straight from the code that says them,
// so the pre-rendered voice never drifts from the replies. Feeds aegis-voice/generate.py.
// Run: node scripts/voice-lines.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const aegis = '/src/components/Aegis';

// Vite loads the modules exactly as the page does: TypeScript, JSON and `?url` imports.
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
const load = (path: string) => vite.ssrLoadModule(path);

try {
  const { reply } = await load(`${aegis}/replies.ts`);
  const brain = await load(`${aegis}/brain.ts`);
  const { startContact, continueContact } = await load(`${aegis}/dialog.ts`);
  const { aegisCopy } = await load(`${aegis}/copy.ts`);
  const { spokenKey, pronounce } = await load(`${aegis}/spoken.ts`);
  const constants = {
    es: (await load('/src/data/constants.es.ts')).default,
    en: (await load('/src/data/constants.en.ts')).default,
  };
  const catalog = JSON.parse(readFileSync(`${root}src/components/Aegis/model/entities.json`, 'utf8'));
  const spec = JSON.parse(readFileSync(`${root}src/components/Aegis/model/model.json`, 'utf8'));
  const repliesSrc = readFileSync(`${root}src/components/Aegis/replies.ts`, 'utf8');
  const brainSrc = readFileSync(`${root}src/components/Aegis/brain.ts`, 'utf8');

  type Lang = 'es' | 'en';
  const lines = new Map<string, { lang: Lang; key: string; text: string; say: string; from: string }>();
  const add = (text: string | null | undefined, lang: Lang, from: string) => {
    const t = text?.trim();
    if (!t) return;
    const key = spokenKey(t, lang);
    const prior = lines.get(key);
    if (prior && prior.text !== t) throw new Error(`Key collision: "${prior.text}" / "${t}"`);
    if (!prior) lines.set(key, { lang, key, text: t, say: pronounce(t, lang), from });
  };

  // Every intent the model knows, every case the replies handle, and the fallback.
  const intents = new Set<string>([...spec.intents, ...[...repliesSrc.matchAll(/case '(\w+)'/g)].map((m) => m[1]), 'ood']);
  const entityValues: Record<string, string>[] = [{}];
  for (const [kind, values] of Object.entries(catalog as Record<string, Record<string, unknown>>)) {
    for (const id of Object.keys(values)) entityValues.push({ [kind]: id });
  }
  const behaviours = [...brainSrc.match(/export type Behaviour = ([^;]+);/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  const sections = ['top', 'experience', 'projects', 'skills', 'education', 'contact'];

  // Lines picked at random are all reachable: walk Math.random through each slot.
  const realRandom = Math.random;
  const eachPick = (fn: () => void) => {
    for (const r of [0, 0.17, 0.34, 0.51, 0.67, 0.84, 0.99]) {
      Math.random = () => r;
      fn();
    }
    Math.random = realRandom;
  };
  // The greeting depends on the hour.
  const RealDate = Date;
  const atHour = (hour: number, fn: () => void) => {
    globalThis.Date = class extends RealDate {
      getHours() {
        return hour;
      }
    } as DateConstructor;
    try {
      fn();
    } finally {
      globalThis.Date = RealDate;
    }
  };

  const model = { params: spec.params, accuracy: 1 };
  for (const lang of ['es', 'en'] as Lang[]) {
    const c = constants[lang];
    const copy = aegisCopy[lang];
    add(copy.intro, lang, 'copy.intro');
    add(copy.tourStopped, lang, 'copy.tourStopped');
    add(copy.tourDone, lang, 'copy.tourDone');

    const fromReply = (r: { text: string; spoken?: string; lang?: Lang; after?: { ok: string; fail: string; spokenOk?: string } }, from: string) => {
      add(r.spoken ?? r.text, r.lang ?? lang, from);
      if (r.after) {
        add(r.after.spokenOk ?? r.after.ok, lang, `${from}.after.ok`);
        add(r.after.fail, lang, `${from}.after.fail`);
      }
    };

    for (const intent of intents) {
      for (const ents of entityValues) {
        for (const text of ['', 'sube', 'baja', 'scroll up', 'scroll down']) {
          eachPick(() => fromReply(reply(intent, ents, { c, text, model }), `reply.${intent}`));
          fromReply(reply(intent, ents, { c, text }), `reply.${intent}`);
        }
      }
    }

    for (const section of sections) {
      atHour(3, () => add(brain.remarkFor(section, c), lang, `remark.${section}`));
      atHour(14, () => add(brain.remarkFor(section, c), lang, `remark.${section}`));
      add(brain.asideFor(section, c), lang, `aside.${section}`);
    }
    for (const kind of behaviours) add(brain.reactionTo(kind, c), lang, `reaction.${kind}`);
    brain.anarchyScript(c).forEach((line: string, i: number) => add(line, lang, `anarchy.${i}`));

    // The contact conversation, walked through every branch.
    const walk = (inputs: string[], intentOf: () => string) => {
      const state: Record<string, unknown> = {};
      fromReply(startContact(c, state), 'contact.start');
      for (const input of inputs) {
        if (!state.contact) break;
        fromReply(continueContact(input, c, state, intentOf), 'contact');
      }
    };
    walk(['cancelar'], () => '');
    walk(['Ana', 'no es correo', 'ana@example.com', 'Hola', 'quizá'], () => 'ood');
    walk(['Ana', 'ana@example.com', 'Hola', 'sí'], () => 'affirm');
    walk(['Ana', 'ana@example.com', 'Hola', 'no'], () => 'deny');
  }

  const out = [...lines.values()].sort((a, b) => a.lang.localeCompare(b.lang) || a.from.localeCompare(b.from) || a.text.localeCompare(b.text));
  writeFileSync(`${root}aegis-voice/lines.json`, `${JSON.stringify(out, null, 2)}\n`);
  const chars = out.reduce((n, l) => n + l.say.length, 0);
  console.log(`lines.json: ${out.length} lines (${out.filter((l) => l.lang === 'es').length} es, ${out.filter((l) => l.lang === 'en').length} en), ${chars} characters`);
} finally {
  await vite.close();
}
