// Writes the facts A.E.G.I.S. is trained on, straight from the portfolio's own data,
// so retraining after a content change never drifts from what the page says.
// Run: node scripts/export-knowledge.ts
import { writeFileSync } from 'node:fs';
import es from '../src/data/constants.es.ts';
import en from '../src/data/constants.en.ts';

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const skillNames = new Set<string>();
for (const c of [es, en]) {
  c.skills.forEach((g) => g.items.forEach((s) => skillNames.add(s)));
  c.experiences.forEach((e) => e.skills.forEach((s) => skillNames.add(s)));
}

const knowledge = {
  sections: ['top', 'experience', 'projects', 'skills', 'education', 'contact'].map((id) => ({
    id,
    es: id === 'top' ? es.copy.nav.home : es.copy.nav[id as keyof typeof es.copy.nav],
    en: id === 'top' ? en.copy.nav.home : en.copy.nav[id as keyof typeof en.copy.nav],
  })),
  companies: es.experiences.map((e) => ({ id: slug(e.company.split(' (')[0]), name: e.company, role: e.role })),
  projects: es.projects.map((p) => ({ id: slug(p.title), name: p.title })),
  skills: [...skillNames].map((name) => ({ id: slug(name), name })),
  personal: { es: es.personal, en: en.personal },
};

writeFileSync(new URL('../aegis-model/data/knowledge.json', import.meta.url), JSON.stringify(knowledge, null, 2));
console.log(
  `knowledge.json: ${knowledge.companies.length} companies, ${knowledge.projects.length} projects, ${knowledge.skills.length} skills`,
);
