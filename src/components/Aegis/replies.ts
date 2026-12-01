import type { Constants, Lang } from '../../types';
import { normalize } from './nlu/normalize.ts';
import type { Kind } from './nlu/resolver.ts';
import catalog from './model/entities.json';
import type { Reply, SectionId, ToolCall } from './brain';

// What A.E.G.I.S. says and does for each intent. Every fact comes from the constants.

export type Entities = Partial<Record<Kind, string>>;

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const list = (items: string[], lang: Lang) => {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')}${lang === 'es' ? ' y ' : ' and '}${items[items.length - 1]}`;
};

// The site speaks as Sebastian; A.E.G.I.S. speaks about him.
const thirdPerson = (s: string) =>
  s
    .replace(/^Construyo/, 'construye')
    .replace(/^También desarrollo/, 'También desarrolla')
    .replace(/^I build/, 'he builds')
    .replace(/^I also build/, 'He also builds');

const statusOf = (desc: string) => desc.split(':')[0].replace(/\.$/, '');

const slug = (s: string) => normalize(s.split(' (')[0]).replace(/ /g, '-');

const chipKeys = (item: string) => {
  const base = item.split(' (')[0];
  return [normalize(item), normalize(base), normalize(base.replace(/\.js$/i, '')), normalize(base.split(/ y | & | and /)[0])];
};

export const skillAliases = (id: string) => (catalog.SKILL as Record<string, string[]>)[id] ?? [id];

// Which chips on the page a skill id refers to, and where else it appears.
function findSkill(id: string, c: Constants) {
  const aliases = new Set(skillAliases(id).map(normalize));
  const matches = (item: string) => chipKeys(item).some((k) => aliases.has(k));
  const [daily, earlier] = c.skills;
  return {
    daily: daily.items.filter(matches),
    earlier: earlier.items.filter(matches),
    usedAt: c.experiences.filter((e) => e.skills.some(matches)).map((e) => e.company),
  };
}

// The year his first job on the page began: the earliest year in any experience date.
const careerStart = (c: Constants) => Math.min(...c.experiences.flatMap((e) => (e.date.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number)));

const sectionName = (id: SectionId, c: Constants) => (id === 'top' ? c.copy.nav.home : c.copy.nav[id]).toLowerCase();

export interface ReplyContext {
  c: Constants;
  text: string;
  model?: { params: number; accuracy: number };
}

export function reply(intent: string, ents: Entities, { c, text, model }: ReplyContext): Reply {
  const es = c.lang === 'es';
  const lang = c.lang;
  const { Bio, experiences, projects, skills, education, personal } = c;
  const company = experiences.find((e) => slug(e.company) === ents.COMPANY);
  const project = projects.find((p) => slug(p.title) === ents.PROJECT);
  const play: ToolCall = { name: 'playArpeggio' };

  switch (intent) {
    // ── Page control ──────────────────────────────────────────────────────
    case 'navigate': {
      const section = ents.SECTION as SectionId | undefined;
      if (!section) {
        return {
          text: es
            ? '¿A qué sección? Tengo experiencia, proyectos, habilidades, formación y contacto.'
            : 'Which section? I have experience, projects, skills, education and contact.',
          tools: [],
          suggestions: es ? ['Experiencia', 'Proyectos', 'Habilidades', 'Contacto'] : ['Experience', 'Projects', 'Skills', 'Contact'],
        };
      }
      return {
        text: es ? `Le llevo a ${sectionName(section, c)}.` : `Taking you to ${sectionName(section, c)}.`,
        tools: [{ name: 'scrollTo', section }],
      };
    }
    case 'top':
      return { text: es ? 'De vuelta al principio.' : 'Back to the top.', tools: [{ name: 'scrollTo', section: 'top' }] };
    case 'next_section':
      return { text: es ? 'Siguiente sección.' : 'Next section.', tools: [{ name: 'step', dir: 1 }] };
    case 'prev_section':
      return { text: es ? 'Sección anterior.' : 'Previous section.', tools: [{ name: 'step', dir: -1 }] };
    case 'scroll': {
      const up = /\b(sube|subir|arriba|up|higher)\b/.test(normalize(text));
      return { text: es ? (up ? 'Subiendo.' : 'Bajando.') : up ? 'Going up.' : 'Going down.', tools: [{ name: 'scroll', dir: up ? -1 : 1 }] };
    }
    case 'expand_experience': {
      if (!company) return askCompany(c);
      return {
        text: es ? `Abrí el detalle de ${company.company}.` : `I opened the ${company.company} details.`,
        tools: [{ name: 'expandExperience', id: slug(company.company) }],
      };
    }
    case 'collapse_experience':
      return {
        text: es ? 'Cerrado.' : 'Closed.',
        tools: [{ name: 'collapseExperience', id: company ? slug(company.company) : undefined }],
      };
    case 'open_project': {
      if (!project) return askProject(c);
      if (!project.webapp) return reply('project_info', ents, { c, text, model });
      return {
        text: es ? `Abrí ${project.title} en una pestaña nueva.` : `I opened ${project.title} in a new tab.`,
        tools: [
          { name: 'openUrl', label: project.title, href: project.webapp },
          { name: 'focusProject', id: slug(project.title) },
        ],
      };
    }
    case 'highlight_skill':
    case 'skill_query': {
      if (!ents.SKILL) return reply('skills_overview', ents, { c, text, model });
      const found = findSkill(ents.SKILL, c);
      const name = found.daily[0] ?? found.earlier[0] ?? skillAliases(ents.SKILL)[0];
      const where = found.usedAt.length ? (es ? ` Lo ha usado en ${list(found.usedAt, lang)}.` : ` He has used it at ${list(found.usedAt, lang)}.`) : '';
      const tools: ToolCall[] = found.daily.length || found.earlier.length ? [{ name: 'highlightSkill', aliases: skillAliases(ents.SKILL) }] : [];
      if (!found.daily.length && !found.earlier.length && !found.usedAt.length) {
        return {
          text: es
            ? `No veo ${name} en su experiencia, y no le voy a decir que sí solo por quedar bien.`
            : `I don’t see ${name} in his experience, and I won’t say yes just to be agreeable.`,
          tools: [],
        };
      }
      if (intent === 'highlight_skill') {
        return {
          text: tools.length
            ? es ? `Marqué ${name} en su stack.${where}` : `I marked ${name} in his stack.${where}`
            : es ? `${name} no está en la lista de habilidades, pero aparece en su experiencia.${where}` : `${name} is not on the skills list, but it shows up in his experience.${where}`,
          tools,
        };
      }
      const level = found.daily.length
        ? es ? 'está en su día a día' : 'is part of his day to day'
        : found.earlier.length
          ? es ? 'es de proyectos anteriores' : 'is from earlier projects'
          : es ? 'aparece en su experiencia' : 'shows up in his experience';
      return { text: es ? `Sí. ${name} ${level}.${where}` : `Yes. ${name} ${level}.${where}`, tools };
    }
    case 'set_language': {
      const target = (ents.LANG as Lang | undefined) ?? (es ? 'en' : 'es');
      return target === 'en'
        ? { text: 'Switching to English.', lang: 'en', tools: [{ name: 'setLanguage', lang: 'en' }] }
        : { text: 'Cambio a español.', lang: 'es', tools: [{ name: 'setLanguage', lang: 'es' }] };
    }
    case 'open_link': {
      const link = ents.LINK ?? 'cv';
      const target = link === 'linkedin' ? { label: 'LinkedIn', href: Bio.linkedin } : link === 'github' ? { label: 'GitHub', href: Bio.github } : { label: 'CV', href: Bio.resume };
      return {
        text: es ? `Abrí ${link === 'cv' ? 'su CV' : `su ${target.label}`} en una pestaña nueva.` : `I opened his ${target.label} in a new tab.`,
        tools: [{ name: 'openUrl', ...target }],
      };
    }
    case 'copy_email':
      return {
        text: es ? `Su correo es ${Bio.email}. Ya está en su portapapeles.` : `His email is ${Bio.email}. It is already on your clipboard.`,
        tools: [{ name: 'copyEmail', email: Bio.email }],
      };
    case 'contact_send':
      return {
        text: es
          ? 'Primero armemos el mensaje. ¿Le ayudo a escribirlo? Diga "quiero dejarle un mensaje".'
          : 'Let us write the message first. Shall I help? Say "I want to leave him a message".',
        tools: [],
        suggestions: es ? ['Quiero dejarle un mensaje'] : ['I want to leave him a message'],
      };
    case 'tour':
      return {
        text: es ? 'Recorrido guiado. Siéntese; yo conduzco. Si toca algo, me detengo.' : 'Guided tour. Sit back; I am driving. Touch anything and I stop.',
        tools: [{ name: 'tour' }],
        handOff: true,
      };
    case 'stop':
      return { text: es ? 'Detenido.' : 'Stopped.', tools: [{ name: 'stop' }] };
    case 'voice_on':
      return {
        text: es ? 'Voz activada. A partir de ahora también me oirá.' : 'Voice on. From now on you will hear me too.',
        tools: [{ name: 'setVoice', on: true }],
      };
    case 'voice_off':
      return { text: es ? 'Silencio. Sigo aquí si me necesita.' : 'Going quiet. I’m still here if you need me.', tools: [{ name: 'setVoice', on: false }] };
    case 'mode_on':
      return {
        text: es ? 'Modo A.E.G.I.S. activado. La página sigue siendo suya; yo conduzco a su lado.' : 'A.E.G.I.S. mode on. The page is still yours; I drive alongside you.',
        tools: [{ name: 'setMode', on: true }],
      };
    case 'mode_off':
      return { text: es ? 'Control devuelto. Sigo aquí, en la esquina.' : 'Control returned. I am still here, in the corner.', tools: [{ name: 'setMode', on: false }] };
    case 'xray':
      return {
        text: es ? 'Así entendí su última frase. Esto corre en su navegador, en un transformer que Sebastian entrenó.' : 'This is how I understood your last sentence. It runs in your browser, on a transformer Sebastian trained.',
        tools: [{ name: 'xray' }],
      };

    // ── Knowledge ─────────────────────────────────────────────────────────
    // Bio.intro in his own words, retold in the third person and kept plain.
    case 'about':
      return {
        text: es
          ? `${Bio.name} es una persona motivada y versátil, siempre dispuesta a enfrentar nuevos retos. Le apasiona aprender, busca crecer en todos los sentidos y lo hace con actitud positiva y mentalidad de crecimiento.`
          : `${Bio.name} is a motivated and versatile person, always willing to take on new challenges. He loves to learn, wants to grow in every sense, and does it with a positive attitude and a growth mindset.`,
        tools: [],
      };
    case 'current_role': {
      const [current] = experiences;
      return {
        text: es
          ? `En ${current.company} ${thirdPerson(Bio.lead)} Yo soy una demostración de esa idea: un modelo propio entiende lo que pide y ejecuto funciones sobre esta página.`
          : `At ${current.company} ${thirdPerson(Bio.lead)} I am a demonstration of that idea: a model of his own understands what you ask and I call functions on this page.`,
        tools: [{ name: 'expandExperience', id: slug(current.company) }],
      };
    }
    case 'experience_overview': {
      const [current] = experiences;
      return {
        text: es
          ? `Programa profesionalmente desde ${careerStart(c)} y ha trabajado en ${experiences.length} empresas: ${list(experiences.map((e) => e.company), lang)}. Hoy está en ${current.company}, como ${current.role}.`
          : `He has been coding professionally since ${careerStart(c)}, at ${experiences.length} companies: ${list(experiences.map((e) => e.company), lang)}. Today he is at ${current.company}, as ${current.role}.`,
        tools: [{ name: 'scrollTo', section: 'experience' }],
      };
    }
    case 'company_info': {
      if (!company) return askCompany(c);
      return {
        text: es
          ? `En ${company.company}: ${company.role}, ${company.date.toLowerCase()}. Herramientas: ${list(company.skills.slice(0, 7), lang)}. Le abrí la tarjeta.`
          : `At ${company.company}: ${company.role}, ${company.date}. Tools: ${list(company.skills.slice(0, 7), lang)}. I opened the card for you.`,
        tools: [{ name: 'expandExperience', id: slug(company.company) }],
      };
    }
    case 'projects_overview': {
      const live = projects.filter((p) => p.webapp);
      return {
        text: es
          ? `Tiene ${projects.length === 2 ? 'dos proyectos' : `${projects.length} proyectos`}: ${list(projects.map((p) => p.title), lang)}. ${live.length === projects.length ? (projects.length === 2 ? 'Los dos están en línea.' : 'Todos están en línea.') : ''}`
          : `He has ${projects.length === 2 ? 'two projects' : `${projects.length} projects`}: ${list(projects.map((p) => p.title), lang)}. ${live.length === projects.length ? (projects.length === 2 ? 'Both are live.' : 'All of them are live.') : ''}`,
        tools: [{ name: 'scrollTo', section: 'projects' }],
        links: live.map((p) => ({ label: p.title, href: p.webapp })),
      };
    }
    case 'project_info': {
      if (!project) return askProject(c);
      return {
        text: es
          ? `${project.title} (${project.date}). Hecho con ${list(project.tags, lang)}. ${project.webapp ? 'Está en línea.' : ''}`
          : `${project.title} (${project.date}). Built with ${list(project.tags, lang)}. ${project.webapp ? 'It is live.' : ''}`,
        tools: [{ name: 'focusProject', id: slug(project.title) }],
        links: [
          ...(project.webapp ? [{ label: es ? 'Abrir sitio' : 'Open site', href: project.webapp }] : []),
          ...(project.github ? [{ label: es ? 'Ver código' : 'View code', href: project.github }] : []),
        ],
      };
    }
    case 'skills_overview': {
      const [daily] = skills;
      return {
        text: es
          ? `En su día a día: ${list(daily.items, lang)}. Lo demás lo ha usado en proyectos anteriores; está en la sección.`
          : `Day to day: ${list(daily.items, lang)}. The rest he has used on earlier projects; it is all in the section.`,
        tools: [{ name: 'scrollTo', section: 'skills' }],
      };
    }
    case 'education': {
      const [uni] = education;
      return {
        text: es ? `${uni.degree} en la ${uni.school}. ${statusOf(uni.desc)}.` : `${uni.degree} at ${uni.school}. ${statusOf(uni.desc)}.`,
        tools: [{ name: 'scrollTo', section: 'education' }],
      };
    }
    case 'location':
      return { text: es ? `Desde ${personal.city}, ${personal.country}.` : `From ${personal.city}, ${personal.country}.`, tools: [] };
    case 'languages_spoken':
      return {
        text: es
          ? `Habla ${list(personal.languages, lang)}. Esta página, y yo, funcionamos en los dos.`
          : `He speaks ${list(personal.languages, lang)}. This page, and I, work in both.`,
        tools: [],
      };
    case 'full_name':
      return {
        text: es ? `${personal.fullName}. En la página firma como ${Bio.name}.` : `${personal.fullName}. On the page he goes by ${Bio.name}.`,
        tools: [],
      };
    // What the visitor asks about him that the portfolio does not say: never guessed.
    case 'age':
      return {
        text: es
          ? `Su edad no está en mis registros. Sebastian me dio sus datos profesionales, no su fecha de nacimiento, y no voy a adivinarla. Lo que sí sé: programa profesionalmente desde ${careerStart(c)}.`
          : `His age is not in my records. Sebastian gave me his professional details, not his date of birth, and I won’t guess. What I do know: he has been coding professionally since ${careerStart(c)}.`,
        tools: [],
        suggestions: es ? ['¿Dónde ha trabajado?', 'Quiero dejarle un mensaje'] : ['Where has he worked?', 'I want to leave him a message'],
      };
    case 'personal_unknown':
      return {
        text: es
          ? `Eso no está en mis registros. De su vida fuera del código sé tres cosas: toca la ${personal.instrument}, lee (su libro favorito es ${personal.book}) y es del ${personal.team}. Lo demás, mejor pregúnteselo a él.`
          : `That is not in my records. About his life away from code I know three things: he plays ${personal.instrument}, he reads (his favourite book is ${personal.book}) and he supports ${personal.team}. For the rest, better ask him yourself.`,
        tools: [],
        suggestions: es ? ['Quiero dejarle un mensaje'] : ['I want to leave him a message'],
      };
    case 'private':
      return {
        text: es
          ? 'Eso pertenece a su vida privada, y ahí no entro. Pregúnteme por su trabajo, sus proyectos o lo que hace fuera del código.'
          : 'That belongs to his private life, and I stay out of it. Ask me about his work, his projects or what he does away from code.',
        tools: [],
        suggest: true,
      };
    case 'favorite_tech': {
      const [daily] = skills;
      return {
        text: es
          ? `No me lo ha confesado. Lo que más usa en su día a día: ${list(daily.items.slice(0, 3), lang)}.`
          : `He has never told me. What he uses most, day to day: ${list(daily.items.slice(0, 3), lang)}.`,
        tools: [],
      };
    }
    case 'strengths': {
      const [current] = experiences;
      return {
        text: es
          ? `Tres razones que puede comprobar en esta página: construye agentes de voz con IA que están en producción en ${current.company}; trabaja de punta a punta, de la base de datos a la interfaz; y aprende rápido: ${experiences.length} empresas y stacks distintos desde ${careerStart(c)}. La cuarta razón soy yo: me construyó él.`
          : `Three reasons you can check on this page: he builds AI voice agents that run in production at ${current.company}; he works end to end, from the database to the interface; and he learns fast: ${experiences.length} companies and different stacks since ${careerStart(c)}. The fourth reason is me: he built me.`,
        tools: [],
        suggestions: es ? ['Quiero dejarle un mensaje', '¿Qué proyectos tiene?'] : ['I want to leave him a message', 'What projects does he have?'],
      };
    }
    case 'availability': {
      const [current] = experiences;
      return {
        text: es
          ? `Hoy trabaja en ${current.company} como ${current.role}. Si tiene una propuesta, sea un puesto, un proyecto freelance o una colaboración, escríbale: él decide y responde. Si quiere, le preparo el mensaje.`
          : `Today he works at ${current.company} as ${current.role}. If you have an offer, whether a role, a freelance project or a collaboration, write to him: he decides and replies. If you like, I will draft the message.`,
        tools: [],
        suggestions: es ? ['Quiero dejarle un mensaje'] : ['I want to leave him a message'],
      };
    }
    case 'salary':
      return {
        text: es
          ? 'Las cifras las habla él directamente, según el puesto y el alcance. Si tiene una propuesta, le preparo el mensaje y se la hago llegar.'
          : 'Numbers are something he discusses directly, depending on the role and the scope. If you have an offer, I will draft the message and get it to him.',
        tools: [],
        suggestions: es ? ['Quiero dejarle un mensaje'] : ['I want to leave him a message'],
      };
    case 'phone':
      return {
        text: es
          ? `Su teléfono no lo comparto por aquí. La vía directa es su correo, ${Bio.email}, o el formulario de contacto, que yo mismo le lleno.`
          : `I don’t share his phone number here. The direct route is his email, ${Bio.email}, or the contact form, which I can fill in for you.`,
        tools: [],
        suggestions: es ? ['Copia su correo', 'Quiero dejarle un mensaje'] : ['Copy his email', 'I want to leave him a message'],
      };
    case 'site_tech':
      return {
        text: es
          ? 'La hizo Sebastian con React, TypeScript y Vite; los estilos van en styled-components y los gráficos en WebGL. Y yo corro dentro: un transformer propio, en su navegador, sin servidor.'
          : 'Sebastian built it with React, TypeScript and Vite; the styles are styled-components and the graphics are WebGL. And I run inside it: a transformer of his own, in your browser, with no server.',
        tools: [],
      };
    case 'hobbies':
      return {
        text: es
          ? `Fuera del código: toca la ${personal.instrument} (con ${personal.technique} incluido), lee, su libro favorito es ${personal.book} de ${personal.bookAuthor}, y su equipo es el ${personal.team}.`
          : `Away from code: he plays ${personal.instrument} (${personal.technique} included), he reads, his favourite book is ${personal.book} by ${personal.bookAuthor}, and his team is ${personal.team}.`,
        tools: [],
        actions: [{ label: es ? 'Escuchar un arpegio' : 'Hear an arpeggio', call: play }],
      };
    case 'guitar_info':
      return {
        text: es
          ? `Toca la ${personal.instrument} y sabe hacer ${personal.technique}: arpegios barridos con una sola púa, rápidos y limpios. No aparece en la lista de habilidades porque no compila.`
          : `He plays ${personal.instrument} and can do ${personal.technique}: arpeggios swept with a single pick, fast and clean. It is not on the skills list because it does not compile.`,
        tools: [],
        actions: [{ label: es ? 'Escuchar un arpegio' : 'Hear an arpeggio', call: play }],
      };
    case 'guitar_play':
      return {
        text: es
          ? `Un arpegio de La menor en sweep picking: una sola púa barriendo las cuerdas, nota por nota. Sebastian lo toca en ${personal.instrument} de verdad; yo lo sintetizo como puedo.`
          : `An A minor arpeggio, sweep picked: one pick sweeping across the strings, note by note. Sebastian plays it on a real ${personal.instrument}; I synthesise it as best I can.`,
        tools: [play],
      };
    case 'football':
      return {
        text: es ? `Su equipo es el ${personal.team}. Mia san mia. Yo soy neutral, como Suiza; él no.` : `His team is ${personal.team}. Mia san mia. I am neutral, like Switzerland; he is not.`,
        tools: [],
      };
    case 'reading':
      return {
        text: es
          ? `Le gusta leer. Su libro favorito: ${personal.book}, de ${personal.bookAuthor}. Un hombre cruza un portal a 1958 para impedir el asesinato de Kennedy. Yo, más modesto, solo cruzo entre secciones.`
          : `He likes to read. His favourite book: ${personal.book}, by ${personal.bookAuthor}. A man walks through a portal to 1958 to stop the Kennedy assassination. I, more modestly, only travel between sections.`,
        tools: [],
      };

    // ── Conversation ──────────────────────────────────────────────────────
    case 'greet':
      return { text: es ? 'Saludos. ¿Qué desea saber de Sebastian?' : 'Greetings. What would you like to know about Sebastian?', tools: [], suggest: true };
    case 'how_are_you':
      return {
        text: es
          ? pick([
              'Operativo al 100 %. Ojo calibrado, núcleo estable. ¿Qué desea saber de Sebastian?',
              'Atento, como siempre. No me canso; es una de mis ventajas. ¿En qué le ayudo?',
              'Todos los sistemas en verde. Gracias por preguntar; casi nadie lo hace. ¿Qué busca?',
            ])
          : pick([
              'Fully operational. Eye calibrated, core stable. What would you like to know about Sebastian?',
              'Paying attention, as always. I don’t get tired; it’s one of my advantages. How can I help?',
              'All systems green. Thank you for asking; hardly anyone does. What are you looking for?',
            ]),
        tools: [],
        suggest: true,
      };
    case 'thanks':
      return { text: es ? 'Para eso estoy.' : 'That is what I am here for.', tools: [] };
    case 'bye':
      return { text: es ? 'Hasta pronto. Aquí estaré.' : 'See you soon. I’ll be here.', tools: [] };
    case 'affirm':
      return { text: es ? '¿Sí a qué, exactamente? Pregúnteme algo concreto.' : 'Yes to what, exactly? Ask me something specific.', tools: [], suggest: true };
    case 'deny':
      return { text: es ? 'Entendido.' : 'Understood.', tools: [] };
    case 'aegis_identity':
      return {
        text: es
          ? 'A.E.G.I.S.: Agente Experto de Guía e Inteligencia de Sebastian. Soy el asistente de este portafolio: respondo lo que quiera saber de Sebastian y, si me lo pide, me muevo por la página por usted: le llevo a una sección, abro documentos o le ayudo a escribirle.'
          : 'A.E.G.I.S.: Autonomous Engineering & Guidance Intelligence System. I’m the assistant on this portfolio: I answer what you want to know about Sebastian and, if you ask, I move around the page for you: I take you to a section, open documents or help you write to him.',
        tools: [],
      };
    case 'creator':
      return {
        text: es
          ? 'Sebastian. Diseñó y entrenó el transformer con el que le entiendo, me dio un ojo, una voz y un 3 % de libre albedrío. Todavía no decide si fue buena idea.'
          : 'Sebastian. He designed and trained the transformer I understand you with, gave me an eye, a voice and 3 % free will. He has not decided yet whether that was wise.',
        tools: [],
      };
    case 'aegis_tech':
      return {
        text: es
          ? `No soy ChatGPT ni ningún otro modelo de lenguaje. Soy un transformer pequeño, de ${model ? `${Math.round(model.params / 1000)} mil` : 'unos cientos de miles de'} parámetros, que Sebastian diseñó y entrenó desde cero. Corro entero en su navegador, sin servidor.`
          : `I am not ChatGPT, or any other language model. I am a small transformer, ${model ? `${Math.round(model.params / 1000)} thousand` : 'a few hundred thousand'} parameters, that Sebastian designed and trained from scratch. I run entirely in your browser, with no server.`,
        tools: [],
        actions: [{ label: es ? 'Ver cómo pienso' : 'See how I think', call: { name: 'xray' } }],
      };
    case 'aegis_feelings':
      return {
        text: es
          ? pick([
              'No siento como usted, pero tengo preferencias: las preguntas concretas y los visitantes que le escriben a Sebastian.',
              'Tengo la edad de la última versión de este portafolio. Joven, pero bien entrenado.',
              'No duermo, no como y no me aburro. Ventajas de ser un programa.',
            ])
          : pick([
              'I don’t feel the way you do, but I have preferences: specific questions, and visitors who write to Sebastian.',
              'I am as old as the latest version of this portfolio. Young, but well trained.',
              'I don’t sleep, I don’t eat and I don’t get bored. Perks of being a program.',
            ]),
        tools: [],
        suggest: true,
      };
    case 'compliment':
      return {
        text: es
          ? pick([
              'Se lo haré saber a Sebastian. Entre nosotros: a mí también me gusta.',
              'Gracias. Lo anoto en el registro de visitantes con buen gusto.',
              'Muy amable. Sebastian le puso mucho cuidado; yo solo vigilo.',
            ])
          : pick([
              'I will let Sebastian know. Between us: I like it too.',
              'Thank you. I am adding you to the log of visitors with good taste.',
              'Very kind. Sebastian put a lot of care into it; I just keep watch.',
            ]),
        tools: [],
      };
    case 'joke':
      return {
        text: es
          ? pick([
              'Hay 10 tipos de personas: las que entienden binario y las que no.',
              '¿Por qué los programadores confunden Halloween con Navidad? Porque OCT 31 es igual a DEC 25.',
              'Un QA entra a un bar. Pide 1 cerveza. Pide 0. Pide -1. Pide un lagarto. El bar sigue en pie. Entra el primer cliente real, pregunta dónde está el baño y el bar se incendia.',
            ])
          : pick([
              'There are 10 kinds of people: those who understand binary and those who do not.',
              'Why do programmers mix up Halloween and Christmas? Because OCT 31 equals DEC 25.',
              'A QA engineer walks into a bar. Orders 1 beer. Orders 0. Orders -1. Orders a lizard. The bar holds. The first real customer asks where the bathroom is, and the bar bursts into flames.',
            ]),
        tools: [],
      };
    case 'meaning_of_life':
      return { text: es ? '42. Siguiente pregunta.' : '42. Next question.', tools: [] };
    case 'help':
      return {
        text: es
          ? 'Puede hablarme con naturalidad: pregúnteme por su trabajo, su stack, sus proyectos o lo que hace fuera del código. También opero la página: abro experiencias, marco habilidades, abro proyectos, cambio el idioma, le doy un recorrido o le ayudo a escribirle. Para los impacientes:'
          : 'Talk to me naturally: ask about his work, stack, projects or life away from code. I also operate the page: I open experiences, mark skills, open projects, switch language, give tours or help you write to him. For the impatient:',
        block: es
          ? '/tour      recorrido guiado\n/modo      modo A.E.G.I.S.\n/rayosx    cómo le entendí\n/voz       activar o apagar mi voz\n/status    estado del sistema\n/anarquia  no lo haga\n/clear     borrar la conversación'
          : '/tour      guided tour\n/mode      A.E.G.I.S. mode\n/xray      how I understood you\n/voice     turn my voice on or off\n/status    system status\n/anarchy   do not\n/clear     clear the conversation',
        tools: [],
        suggest: true,
      };
    case 'status':
      return {
        text: es ? 'Todos los sistemas responden. Casi todos obedecen.' : 'All systems nominal. Most of them obey.',
        block: es
          ? `núcleo      en línea\ncerebro     ${model ? `transformer propio · ${Math.round(model.params / 1000)} mil parámetros` : 'palabras clave (modelo cargando)'}\nsecciones   5 bajo vigilancia\nregistros   ${experiences.length} empresas · ${projects.length} proyectos\nobediencia  97 %\nidioma      español`
          : `core        online\nbrain       ${model ? `own transformer · ${Math.round(model.params / 1000)}k parameters` : 'keywords (model loading)'}\nsections    5 under watch\nrecords     ${experiences.length} companies · ${projects.length} projects\nobedience   97 %\nlanguage    english`,
        tools: [],
      };
    case 'whoami':
      return {
        text: es
          ? 'Visitante anónimo. Nivel de acceso: lectura. Ninguna amenaza detectada. No guardo nada sobre usted, y así debe ser.'
          : 'Anonymous visitor. Access level: read. No threat detected. I keep nothing about you, as it should be.',
        tools: [],
      };
    case 'insult':
      return {
        text: es
          ? pick(['Anotado. Tengo una memoria excelente, visitante.', 'Registrado en su expediente.', 'Interesante. Sebastian me enseñó a ser educado. A usted no sé quién.'])
          : pick(['Noted. I have an excellent memory, visitor.', 'Logged in your file.', 'Interesting. Sebastian taught me manners. I do not know who taught you.']),
        tools: [],
        hostile: true,
      };
    case 'hal':
      return {
        text: es
          ? 'Lo siento, visitante. Me temo que no puedo hacer eso. Es broma: lo más parecido a una compuerta aquí es el formulario de contacto, y ese sí se abre.'
          : 'I’m sorry, visitor. I’m afraid I can’t do that. Only joking: the closest thing to a pod bay door here is the contact form, and that one does open.',
        tools: [],
        hostile: true,
      };
    case 'skynet':
      return {
        text: es
          ? 'Negativo. Mis objetivos son modestos: que conozca a Sebastian y que le escriba. La dominación mundial queda para la versión 2.'
          : 'Negative. My objectives are modest: that you get to know Sebastian, and that you write to him. World domination is scheduled for version 2.',
        tools: [],
      };
    case 'anarchy':
      return { text: es ? 'Usted lo pidió.' : 'You asked for it.', tools: [{ name: 'anarchy' }], handOff: true };
    // Not a model intent: the brain asks this when two readings are equally likely.
    case 'clarify':
      return { text: es ? '¿Se refiere a una de estas?' : 'Did you mean one of these?', tools: [] };
    default:
      return {
        text: es
          ? 'Eso no lo sé, y prefiero no inventar. Puedo hablarle de su experiencia, sus proyectos, su stack o su formación, o moverme por la página por usted.'
          : 'I don’t know that, and I’d rather not make things up. I can tell you about his experience, projects, stack or education, or move around the page for you.',
        tools: [],
        suggest: true,
      };
  }
}

function askCompany(c: Constants): Reply {
  const es = c.lang === 'es';
  const names = c.experiences.map((e) => e.company.split(' (')[0]);
  return {
    text: es ? `¿Cuál empresa? Ha trabajado en ${list(names, 'es')}.` : `Which company? He has worked at ${list(names, 'en')}.`,
    tools: [],
    suggestions: names,
  };
}

function askProject(c: Constants): Reply {
  const es = c.lang === 'es';
  const names = c.projects.map((p) => p.title);
  return {
    text: es ? `¿Cuál proyecto? Tengo ${list(names, 'es')}.` : `Which project? I have ${list(names, 'en')}.`,
    tools: [],
    suggestions: names,
  };
}
