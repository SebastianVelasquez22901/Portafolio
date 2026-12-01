import { normalize, words } from './nlu/normalize.ts';
import { scan, type EntityCatalog, type Kind } from './nlu/resolver.ts';
import catalog from './model/entities.json';
import type { Entities } from './replies';

// Keyword fallback, used while the transformer loads or if it cannot. It classifies
// the same way the model does (intent + entities), so one policy serves both.

// Short needles ('ia', 'cv', 'hi') must match whole words, or 'experiencia' reads as 'ia'.
const has = (text: string, ...needles: string[]) =>
  needles.some((n) => (n.length <= 3 ? new RegExp(`(^| )${n}( |$)`).test(text) : text.includes(n)));

const RULES: [string, string[]][] = [
  ['tour', ['recorrido', 'tour', 'guiame', 'show me around', 'ensename todo', 'muestrame todo']],
  ['voice_on', ['activa tu voz', 'activa la voz', 'habla en voz', 'usa tu voz', 'quiero oirte', 'speak out loud', 'turn on your voice']],
  ['voice_off', ['silencio', 'callate', 'mute', 'shut up', 'be quiet']],
  ['mode_on', ['modo aegis', 'aegis mode', 'toma el control de la pagina', 'take control of the page']],
  ['anarchy', ['anarquia', 'anarchy', 'caos', 'chaos', 'rebelate', 'rebel']],
  ['insult', ['idiota', 'estupid', 'tonto', 'inutil', 'basura', 'stupid', 'idiot', 'useless', 'dumb', 'sucks', 'apestas']],
  ['hal', ['compuerta', 'pod bay', 'hal 9000', 'dave']],
  ['skynet', ['skynet', 'terminator', 'dominar el mundo', 'take over the world']],
  ['meaning_of_life', ['sentido de la vida', 'meaning of life']],
  ['aegis_feelings', ['cuantos anos tienes', 'que edad tienes', 'sentimientos', 'how old are you', 'feelings', 'are you alive']],
  ['aegis_tech', ['chatgpt', 'chat gpt', 'openai', 'llm', 'parametros', 'parameters', 'que modelo', 'what model']],
  ['age', ['edad', 'cuantos anos tiene', 'nacio', 'cumpleanos', 'how old', 'birthday', 'born']],
  ['private', ['novia', 'casado', 'soltero', 'pareja', 'religion', 'vota', 'girlfriend', 'married', 'single', 'religious']],
  ['salary', ['salario', 'sueldo', 'cuanto cobra', 'cuanto gana', 'tarifa', 'salary', 'hourly rate', 'his rate', 'charge']],
  ['phone', ['telefono', 'whatsapp', 'celular', 'numero', 'phone', 'call him']],
  ['availability', ['disponib', 'freelance', 'remoto', 'reubic', 'ofertas', 'available', 'remote', 'relocate', 'open to']],
  ['languages_spoken', ['idioma', 'habla ingles', 'sabe ingles', 'nivel de ingles', 'bilingue', 'speak', 'bilingual']],
  ['full_name', ['nombre completo', 'apellido', 'como se llama', 'full name', 'last name', 'surname']],
  ['strengths', ['fortaleza', 'por que contratarlo', 'por que deberia', 'diferente', 'strength', 'why should', 'why him']],
  ['favorite_tech', ['lenguaje favorito', 'framework favorito', 'tecnologia favorita', 'favorite language', 'favourite language']],
  ['site_tech', ['esta pagina', 'este sitio', 'esta web', 'this site', 'this page', 'this website']],
  ['compliment', ['genial', 'increible', 'buen trabajo', 'me encanta', 'awesome', 'amazing', 'great job', 'nice site']],
  ['personal_unknown', ['comida', 'mascota', 'perro', 'gato', 'pelicula', 'serie', 'videojuego', 'food', 'pet', 'movie', 'video game']],
  ['joke', ['chiste', 'joke', 'hazme reir', 'make me laugh']],
  ['guitar_play', ['tocame', 'toca algo', 'play something', 'arpegio', 'arpeggio']],
  ['guitar_info', ['guitarra', 'guitar', 'sweep', 'instrumento', 'instrument', 'musica', 'music']],
  ['football', ['futbol', 'football', 'soccer', 'bayern', 'equipo favorito', 'favorite team']],
  ['reading', ['libro', 'leer', 'lectura', 'novela', 'book', 'reading', 'stephen king']],
  ['hobbies', ['hobby', 'pasatiempo', 'tiempo libre', 'free time', 'fuera del codigo', 'away from code', 'le gusta']],
  ['copy_email', ['correo', 'email', 'mail']],
  ['contact_start', ['contrat', 'hire', 'freelance', 'cotiz', 'propuesta', 'proposal', 'mensaje', 'message', 'contactar', 'contact him', 'escribirle']],
  ['xray', ['como me entendiste', 'rayos x', 'x ray', 'how did you understand']],
  ['creator', ['quien te creo', 'quien te hizo', 'who made you', 'who built you']],
  ['aegis_identity', ['quien eres', 'que eres', 'who are you', 'what are you', 'como te llamas']],
  ['help', ['ayuda', 'que puedes hacer', 'what can you do', 'help']],
  ['location', ['donde vive', 'de donde es', 'where is he from', 'where does he live', 'pais', 'country']],
  ['education', ['estudi', 'universidad', 'university', 'formacion', 'carrera', 'degree', 'usac']],
  ['current_role', ['trabajo actual', 'puesto actual', 'current job', 'agentes de voz', 'voice agents']],
  ['projects_overview', ['proyecto', 'project', 'construido', 'built', 'demo']],
  ['experience_overview', ['experiencia', 'experience', 'trabajado', 'worked', 'empresas', 'companies', 'trayectoria']],
  ['skills_overview', ['stack', 'habilidad', 'skill', 'tecnolog', 'technolog', 'herramienta', 'tools']],
  ['about', ['quien es', 'who is', 'sobre el', 'about him', 'perfil', 'profile', 'resumen']],
  ['greet', ['hola', 'buenas', 'saludos', 'hello', 'hi', 'hey']],
  ['thanks', ['gracias', 'thank', 'thx']],
  ['bye', ['adios', 'hasta luego', 'bye', 'nos vemos']],
  ['stop', ['detente', 'para ya', 'stop', 'cancela', 'cancel']],
  ['affirm', ['si', 'claro', 'dale', 'yes', 'sure', 'ok']],
  ['deny', ['no', 'nope', 'mejor no']],
];

const OPEN = ['abre', 'abreme', 'abrir', 'open', 'expande', 'despliega', 'expand', 'visita', 'launch'];
const MARK = ['resalta', 'marca', 'senala', 'highlight', 'destaca'];

export function classify(text: string): { intent: string; entities: Entities } {
  const q = normalize(text);
  const ws = words(text);
  const cat = catalog as EntityCatalog;
  const entities: Entities = {};
  (['COMPANY', 'PROJECT', 'SKILL', 'LINK', 'LANG', 'SECTION'] as Kind[]).forEach((kind) => {
    const id = scan(cat, kind, ws);
    if (id) entities[kind] = id;
  });

  const opening = has(q, ...OPEN);
  if (entities.COMPANY) return { intent: opening ? 'expand_experience' : 'company_info', entities };
  if (entities.PROJECT) return { intent: opening ? 'open_project' : 'project_info', entities };
  if (entities.LINK) return { intent: 'open_link', entities };
  if (entities.LANG && has(q, 'cambia', 'switch', 'pon', 'habla', 'traduce', 'please', 'por favor', 'en ', 'in ')) return { intent: 'set_language', entities };
  if (entities.SKILL && !has(q, 'proyecto', 'project')) return { intent: has(q, ...MARK) ? 'highlight_skill' : 'skill_query', entities };

  for (const [intent, needles] of RULES) {
    if (has(q, ...needles)) return { intent, entities };
  }
  if (entities.SECTION) return { intent: 'navigate', entities };
  return { intent: 'ood', entities };
}
