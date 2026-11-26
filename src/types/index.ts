export type Lang = 'es' | 'en';

export interface Bio {
  name: string;
  role: string;
  company: string;
  lead: string;
  description: string;
  email: string;
  github: string;
  resume: string;
  linkedin: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface Experience {
  id: number;
  img: string;
  role: string;
  company: string;
  date: string;
  desc: string;
  skills: string[];
  current?: boolean;
  link?: string;
}

export interface Education {
  id: number;
  img: string;
  school: string;
  date: string;
  degree: string;
  desc: string;
}

export interface Project {
  id: number;
  title: string;
  date: string;
  description: string;
  image: string;
  tags: string[];
  github: string;
  webapp: string;
}

export interface Course {
  name: string;
  issuer: string;
  link: string;
}

export interface Copy {
  nav: { experience: string; projects: string; skills: string; education: string; contact: string; skip: string; menu: string; home: string };
  hero: { contact: string; resume: string; photoAlt: string };
  experience: { title: string; intro: string; current: string; showMore: string; showLess: string; visit: string };
  projects: { title: string; intro: string; live: string; code: string };
  skills: { title: string; intro: string };
  education: { title: string; courses: string; certificate: string };
  contact: {
    title: string;
    intro: string;
    directTitle: string;
    copy: string;
    copied: string;
    formTitle: string;
    email: string;
    name: string;
    subject: string;
    message: string;
    send: string;
    sending: string;
    success: string;
    error: string;
  };
  footer: { rights: string };
}

export interface Constants {
  Bio: Bio;
  skills: SkillGroup[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  courses: Course[];
  copy: Copy;
  lang: Lang;
}
