import type { Constants } from '../types';

const Bio = {
  name: 'Sebastian Velasquez',
  role: 'Senior AI Developer',
  company: 'Steamops',
  intro:
    'Soy una persona motivada y versátil, siempre dispuesta a enfrentar nuevos desafíos. Con una pasión por aprender, estoy comprometido a crecer de una manera integral. Con una actitud positiva y una mentalidad de crecimiento.',
  lead: 'Construyo agentes de voz con IA que entienden el contexto y se conectan en tiempo real con CRM, VoIP y Twilio.',
  description:
    'También desarrollo aplicaciones full stack de punta a punta, de la base de datos a la interfaz, con Python, NestJS, Next.js y .NET.',
  email: 'sebastianavb2291@gmail.com',
  github: 'https://github.com/SebastianVelasquez22901',
  resume: '/Portafolio/cv/Sebastian-Velasquez-CV-ES.pdf',
  linkedin: 'https://www.linkedin.com/in/sebastian-alejandro-velasquez-bonilla-49189726b/',
};

const skills = [
  {
    title: 'Mi día a día',
    items: ['Python', 'FastAPI', 'LangChain', 'LLMs y function calling', 'Twilio', 'NestJS', 'Next.js', 'React', 'TypeScript', 'Docker', 'AWS', 'CI/CD'],
  },
  {
    title: 'También he trabajado con',
    items: ['.NET Core', 'Blazor', 'Vue.js', 'Node.js', 'SQL Server', 'SSAS (cubos OLAP)', 'PostgreSQL', 'MySQL', 'Odoo', 'Spring Boot', 'Git', 'Postman', 'Claude Code'],
  },
];

const courses = [
  {
    name: 'Nest: desarrollo backend escalable con Node',
    issuer: 'Udemy',
    link: 'https://udemy-certificate.s3.amazonaws.com/image/UC-d8e7952a-4c30-4e5d-a60d-64bf6bcc83e2.jpg',
  },
];

// Ordered newest first: the current role leads.
const experiences = [
  {
    id: 3,
    img: 'https://framerusercontent.com/images/5gz6pXyT1LLMVzsZOf27lhUzY.png?scale-down-to=512&lossless=1',
    role: 'Senior AI Developer',
    company: 'Steamops',
  intro:
    'Soy una persona motivada y versátil, siempre dispuesta a enfrentar nuevos desafíos. Con una pasión por aprender, estoy comprometido a crecer de una manera integral. Con una actitud positiva y una mentalidad de crecimiento.',
    date: 'Febrero 2026 – presente',
    current: true,
    desc: 'Diseño, desarrollo y despliego aplicaciones impulsadas por IA y flujos de automatización de voz, integrando LLMs con capacidades de function calling para interacciones dinámicas y conscientes del contexto. Construyo integraciones en tiempo real con sistemas externos (CRM, VoIP) y flujos de comunicación basados en Twilio. Trabajo con arquitecturas modulares y event-driven, asegurando escalabilidad, seguridad y mantenibilidad mediante buenas prácticas de CI/CD.',
    skills: ['Python', 'LangChain', 'FastAPI', 'Twilio', 'LLMs', 'NestJS', 'Next.js', 'React', 'AWS', 'Docker', 'CI/CD', 'REST APIs', 'ChatGPT', 'Brainbase'],
  },
  {
    id: 2,
    img: 'https://incomel.odoo.com/web/image/website/1/logo/INCOMEL?unique=685b70e',
    role: 'Analista desarrollador',
    company: 'Incomel',
    date: 'Abril 2025 – febrero 2026',
    desc: 'Realicé análisis y manipulación de datos, desarrollando soluciones con .NET Core, Vue.js, Odoo y Python. También construí data warehouses y cubos OLAP con SQL Server Analysis Services para mejorar la toma de decisiones de la empresa.',
    skills: ['.NET Core', 'Vue.js', 'Odoo', 'Python', 'SQL Server', 'SSAS', 'Data warehouses'],
  },
  {
    id: 1,
    img: 'marevi.webp',
    role: 'Desarrollador frontend',
    company: 'Marevi',
    date: 'Enero 2025',
    link: 'https://marevi.art',
    desc: 'Desarrollé el frontend de una aplicación web con un diseño responsivo y optimizado para rendimiento.',
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Bootstrap', 'Git'],
  },
  {
    id: 0,
    img: 'https://directorio.industriaguate.com/wp-content/uploads/listing-uploads/logo/2023/04/logo-solurollo-2.jpg',
    role: 'Desarrollador full stack',
    company: 'Solurollos (Gegosmart)',
    date: 'Mayo 2023 – abril 2024',
    desc: 'Desarrollé frontend y backend con .NET Core 6, Next.js, NestJS y Vue.js, con SQL Server como base de datos principal, implementando soluciones robustas y escalables.',
    skills: ['.NET Core 6', 'SQL Server', 'MySQL', 'Blazor', 'NestJS', 'TypeScript', 'Node.js', 'Next.js'],
  },
];

const education = [
  {
    id: 0,
    img: 'https://ceur.usac.edu.gt/imagen/usac.gif',
    school: 'Universidad de San Carlos de Guatemala',
    date: '2020 – presente',
    degree: 'Ingeniería en Ciencias y Sistemas',
    desc: 'Pensum cerrado: aprobé todos los cursos de la carrera.',
  },
  {
    id: 1,
    img: 'https://www.flacsi.net/web2019/wp-content/uploads/2011/12/2-4.jpg',
    school: 'Colegio Loyola',
    date: '2015 – 2019',
    degree: 'Bachillerato en Computación',
    desc: 'Bachillerato con orientación en computación.',
  },
];

const projects = [
  {
    id: 0,
    title: 'Solar System',
    date: 'Enero 2026 – presente',
    description:
      'Un día me pregunté cómo se vería el sistema solar en 3D, así que construí esta aplicación web interactiva con React, TypeScript y Three.js.',
    image: 'space.webp',
    tags: ['React', 'TypeScript', 'Three.js'],
    github: 'https://github.com/SebastianVelasquez22901/solar-system',
    webapp: 'https://sebastianvelasquez22901.github.io/solar-system/',
  },
  {
    id: 1,
    title: 'Aransasú Aguilar',
    date: '2025',
    description:
      'Sitio web oficial de Aransasú Aguilar, psicóloga humanista-existencial. Presenta sus servicios terapéuticos con un diseño limpio, profesional y centrado en el bienestar.',
    image: 'aranzasu.webp',
    tags: ['React', 'JavaScript', 'Bootstrap'],
    github: '',
    webapp: 'https://aransasu.com/',
  },
];

const copy = {
  nav: {
    experience: 'Experiencia',
    projects: 'Proyectos',
    skills: 'Habilidades',
    education: 'Formación',
    contact: 'Contacto',
    skip: 'Saltar al contenido',
    menu: 'Menú',
    home: 'Inicio',
  },
  hero: {
    contact: 'Escríbeme',
    resume: 'Ver CV',
    photoAlt: 'Retrato de Sebastian Velasquez',
  },
  experience: {
    title: 'Experiencia',
    intro: 'De lo más reciente a lo primero.',
    current: 'Actual',
    showMore: 'Ver detalle',
    showLess: 'Ocultar detalle',
    visit: 'Ver sitio',
  },
  projects: {
    title: 'Proyectos',
    intro: 'Cosas que he construido y que puedes abrir ahora mismo.',
    live: 'Abrir sitio',
    code: 'Ver código',
  },
  skills: {
    title: 'Con qué trabajo',
    intro: 'Arriba, lo que uso en producción; abajo, lo que he usado en otros proyectos.',
  },
  education: {
    title: 'Formación',
    courses: 'Cursos',
    certificate: 'Ver certificado',
  },
  contact: {
    title: 'Hablemos',
    intro: 'Quedo a la orden para cualquier duda o para trabajar juntos, ya sea un puesto o un proyecto.',
    directTitle: 'Escríbeme directo',
    copy: 'Copiar correo',
    copied: 'Correo copiado',
    formTitle: 'O déjame un mensaje',
    email: 'Tu correo',
    name: 'Tu nombre',
    subject: 'Asunto',
    message: 'Mensaje',
    send: 'Enviar mensaje',
    sending: 'Enviando…',
    success: '¡Gracias! Tu mensaje llegó; te responderé a tu correo.',
    error: 'No se pudo enviar el mensaje. Tu texto sigue aquí; inténtalo de nuevo o escríbeme a',
  },
  footer: {
    rights: 'Diseñado y construido por Sebastian Velasquez.',
  },
};

const personal = {
  instrument: 'guitarra',
  technique: 'sweep picking',
  team: 'Bayern Múnich',
  book: '22/11/63',
  bookAuthor: 'Stephen King',
  country: 'Guatemala',
  city: 'Ciudad de Guatemala',
  fullName: 'Sebastián Alejandro Velásquez Bonilla',
  languages: ['español, su lengua materna', 'inglés intermedio-avanzado, con competencia profesional'],
};

const constants: Constants = { Bio, courses, education, experiences, projects, skills, copy, personal, lang: 'es' };
export default constants;
