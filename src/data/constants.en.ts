import type { Constants } from '../types';

const Bio = {
  name: 'Sebastian Velasquez',
  role: 'Senior AI Developer',
  company: 'Steamops',
  intro:
    'I am a motivated and versatile person, always willing to face new challenges. With a passion for learning, I am committed to growing in a comprehensive way. With a positive attitude and a growth mindset.',
  lead: 'I build AI voice agents that understand context and connect in real time with CRMs, VoIP and Twilio.',
  description:
    'I also build full-stack applications end to end, from the database to the interface, with Python, NestJS, Next.js and .NET.',
  email: 'sebastianavb2291@gmail.com',
  github: 'https://github.com/SebastianVelasquez22901',
  resume: '/Portafolio/cv/Sebastian-Velasquez-CV-EN.pdf',
  linkedin: 'https://www.linkedin.com/in/sebastian-alejandro-velasquez-bonilla-49189726b/',
};

const skills = [
  {
    title: 'Day to day',
    items: ['Python', 'FastAPI', 'LangChain', 'LLMs & function calling', 'Twilio', 'NestJS', 'Next.js', 'React', 'TypeScript', 'Docker', 'AWS', 'CI/CD'],
  },
  {
    title: 'Also worked with',
    items: ['.NET Core', 'Blazor', 'Vue.js', 'Node.js', 'SQL Server', 'SSAS (OLAP cubes)', 'PostgreSQL', 'MySQL', 'Odoo', 'Spring Boot', 'Git', 'Postman', 'Claude Code'],
  },
];

const courses = [
  {
    name: 'Nest: scalable backend development with Node',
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
    'I am a motivated and versatile person, always willing to face new challenges. With a passion for learning, I am committed to growing in a comprehensive way. With a positive attitude and a growth mindset.',
    date: 'February 2026 – present',
    current: true,
    desc: 'I design, build and deploy AI-powered applications and voice automation flows, integrating LLMs with function calling for dynamic, context-aware interactions. I build real-time integrations with external systems (CRM, VoIP) and Twilio-based communication flows, working with modular, event-driven architectures and ensuring scalability, security and maintainability through CI/CD best practices.',
    skills: ['Python', 'LangChain', 'FastAPI', 'Twilio', 'LLMs', 'NestJS', 'Next.js', 'React', 'AWS', 'Docker', 'CI/CD', 'REST APIs', 'ChatGPT', 'Brainbase'],
  },
  {
    id: 2,
    img: 'https://incomel.odoo.com/web/image/website/1/logo/INCOMEL?unique=685b70e',
    role: 'Developer Analyst',
    company: 'Incomel',
    date: 'April 2025 – February 2026',
    desc: 'I analyzed and transformed data and built solutions with .NET Core, Vue.js, Odoo and Python. I also built data warehouses and OLAP cubes with SQL Server Analysis Services to improve business decision-making.',
    skills: ['.NET Core', 'Vue.js', 'Odoo', 'Python', 'SQL Server', 'SSAS', 'Data warehouses'],
  },
  {
    id: 1,
    img: 'marevi.webp',
    role: 'Frontend Developer',
    company: 'Marevi',
    date: 'January 2025',
    link: 'https://marevi.art',
    desc: 'I built the frontend of a web application with a responsive design optimized for performance.',
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Bootstrap', 'Git'],
  },
  {
    id: 0,
    img: 'https://directorio.industriaguate.com/wp-content/uploads/listing-uploads/logo/2023/04/logo-solurollo-2.jpg',
    role: 'Full Stack Developer',
    company: 'Solurollos (Gegosmart)',
    date: 'May 2023 – April 2024',
    desc: 'I built both frontend and backend with .NET Core 6, Next.js, NestJS and Vue.js, using SQL Server as the main database and delivering robust, scalable solutions.',
    skills: ['.NET Core 6', 'SQL Server', 'MySQL', 'Blazor', 'NestJS', 'TypeScript', 'Node.js', 'Next.js'],
  },
];

const education = [
  {
    id: 0,
    img: 'https://ceur.usac.edu.gt/imagen/usac.gif',
    school: 'Universidad de San Carlos de Guatemala',
    date: '2020 – present',
    degree: 'Computer Science and Systems Engineering',
    desc: 'All coursework completed.',
  },
  {
    id: 1,
    img: 'https://www.flacsi.net/web2019/wp-content/uploads/2011/12/2-4.jpg',
    school: 'Colegio Loyola',
    date: '2015 – 2019',
    degree: 'High school diploma, computing track',
    desc: 'High school with a focus on computing.',
  },
];

const projects = [
  {
    id: 0,
    title: 'Solar System',
    date: 'January 2026 – present',
    description:
      'One day I wondered what the solar system would look like in 3D, so I built this interactive web app with React, TypeScript and Three.js.',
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
      'Official website for Aransasú Aguilar, a humanist-existential psychologist. It presents her therapy services with a clean, professional design centered on well-being.',
    image: 'aranzasu.webp',
    tags: ['React', 'JavaScript', 'Bootstrap'],
    github: '',
    webapp: 'https://aransasu.com/',
  },
];

const copy = {
  nav: {
    experience: 'Experience',
    projects: 'Projects',
    skills: 'Skills',
    education: 'Education',
    contact: 'Contact',
    skip: 'Skip to content',
    menu: 'Menu',
    home: 'Home',
  },
  hero: {
    contact: 'Get in touch',
    resume: 'View résumé',
    photoAlt: 'Portrait of Sebastian Velasquez',
  },
  experience: {
    title: 'Experience',
    intro: 'Most recent first.',
    current: 'Current',
    showMore: 'Show details',
    showLess: 'Hide details',
    visit: 'Visit site',
  },
  projects: {
    title: 'Projects',
    intro: 'Things I have built that you can open right now.',
    live: 'Open site',
    code: 'View code',
  },
  skills: {
    title: 'What I work with',
    intro: 'On top, what I use in production; below, what I have used on other projects.',
  },
  education: {
    title: 'Education',
    courses: 'Courses',
    certificate: 'View certificate',
  },
  contact: {
    title: "Let's talk",
    intro: "I'm happy to answer any question or work together, whether it's a role or a project.",
    directTitle: 'Email me directly',
    copy: 'Copy email',
    copied: 'Email copied',
    formTitle: 'Or leave me a message',
    email: 'Your email',
    name: 'Your name',
    subject: 'Subject',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending…',
    success: 'Thanks! Your message arrived; I will reply to your email.',
    error: 'The message could not be sent. Your text is still here; try again or email me at',
  },
  footer: {
    rights: 'Designed and built by Sebastian Velasquez.',
  },
};

const personal = {
  instrument: 'guitar',
  technique: 'sweep picking',
  team: 'Bayern Munich',
  book: '11/22/63',
  bookAuthor: 'Stephen King',
  country: 'Guatemala',
  city: 'Guatemala City',
  fullName: 'Sebastián Alejandro Velásquez Bonilla',
  languages: ['Spanish, his native language', 'upper-intermediate English, professionally proficient'],
};

const constants: Constants = { Bio, courses, education, experiences, projects, skills, copy, personal, lang: 'en' };
export default constants;
