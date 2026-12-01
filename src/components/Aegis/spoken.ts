import type { Lang } from '../../types';

// What A.E.G.I.S.'s voice actually reads. Shared by the page and by the script that
// pre-renders its lines (aegis-voice/), so both agree on each line's key and wording.

// A line's clip is found by this key: FNV-1a over the language and the exact text.
export function spokenKey(text: string, lang: Lang) {
  let h = 0x811c9dc5;
  const s = `${lang}|${text}`;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

type Rule = [RegExp, string];

// Respellings for what a voice would otherwise read with the wrong language's rules:
// the English of the trade inside Spanish, acronyms, the email, the book's date.
// Order matters: longer phrases first.
const RULES: Record<Lang, Rule[]> = {
  es: [
    // The name's last dot also ends the sentence when a new one follows.
    [/A\.E\.G\.I\.S\.(?=\s+[A-ZÁÉÍÓÚÑ¿¡]|$)/g, 'Éyis.'],
    [/A\.E\.G\.I\.S\./g, 'Éyis'],
    [/sebastianavb2291@gmail\.com/g, 'sebastián, a, ve, be, dos, dos, nueve, uno, arroba gmail punto com'],
    [/22\/11\/63/g, 'veintidós, once, sesenta y tres'],
    [/Senior AI Developer/g, 'Sínior Ei Ai Divéloper'],
    [/\bSebastian\b/g, 'Sebastián'],
    [/\bVelasquez\b/g, 'Velásquez'],
    [/\bSteamops\b/g, 'Stímops'],
    [/\bIA\b/g, 'i a'],
    [/\bCRM\b/g, 'ce erre eme'],
    [/\bVoIP\b/g, 'vóip'],
    [/\bTwilio\b/g, 'Tuílio'],
    [/\bfull stack\b/gi, 'ful stak'],
    [/\bfrontend\b/gi, 'front end'],
    [/\bbackend\b/gi, 'bak end'],
    [/\bstack\b/g, 'stak'],
    [/\btransformer\b/g, 'transfórmer'],
    [/\bCV\b/g, 'ce uve'],
    [/\bGitHub\b/g, 'Guit jab'],
    [/\bLinkedIn\b/g, 'Línkedin'],
    [/\bGit\b/g, 'Guit'],
    [/\bPython\b/g, 'Páiton'],
    [/\bFastAPI\b/g, 'Fast ei pi ai'],
    [/\bLangChain\b/g, 'Lang chéin'],
    [/\bLLMs\b/g, 'ele ele emes'],
    [/\bfunction calling\b/g, 'fánkshon cóling'],
    [/\bNestJS\b/g, 'Nest yei es'],
    [/\bNext\.js\b/g, 'Next yei es'],
    [/\bNode\.js\b/g, 'Nod yei es'],
    [/\bVue\.js\b/g, 'Viu yei es'],
    [/\bThree\.js\b/g, 'Tri yei es'],
    [/\bReact\b/g, 'Riáct'],
    [/\bTypeScript\b/g, 'Taip script'],
    [/\bJavaScript\b/gi, 'Yava script'],
    [/\bDocker\b/g, 'Dóker'],
    [/\bAWS\b/g, 'a doble ve ese'],
    [/\bCI\/CD\b/g, 'ci ai ci di'],
    [/\.NET Core\b/g, 'dot net cor'],
    [/\bBlazor\b/g, 'Bléizor'],
    [/\bSQL Server\b/g, 'es cu ele server'],
    [/\bPostgreSQL\b/g, 'Póstgres cu ele'],
    [/\bMySQL\b/g, 'Mai es cu ele'],
    [/\bSSAS\b/g, 'ese ese a ese'],
    [/\bOLAP\b/g, 'ólap'],
    [/\bOdoo\b/g, 'Odú'],
    [/\bSpring Boot\b/g, 'Spring but'],
    [/\bPostman\b/g, 'Póstman'],
    [/\bClaude Code\b/g, 'Clod Coud'],
    [/\bHTML\b/gi, 'hache te eme ele'],
    [/\bCSS\b/gi, 'ce ese ese'],
    [/\bBootstrap\b/gi, 'Bútstrap'],
    [/\bdata warehouses\b/gi, 'deita uérjauses'],
    [/\brest apis\b/gi, 'rest ei pi ais'],
    [/\bchatgpt\b/gi, 'chat yi pi ti'],
    [/\bstyled-components\b/g, 'stáild compóunents'],
    [/\bWebGL\b/g, 'Web yi ele'],
    [/\bVite\b/g, 'Vit'],
    [/\bfreelance\b/g, 'frílans'],
    [/\bbrainbase\b/gi, 'bréinbeis'],
    [/\bSolar System\b/g, 'Sólar Sístem'],
    [/\bHalloween\b/g, 'Jálouin'],
    [/\bStephen King\b/g, 'Stíven King'],
    [/\bBayern\b/g, 'Báyern'],
    [/\bMia san mia\b/g, 'Mía san mía'],
    [/\bsweep picking\b/g, 'suíp píking'],
    [/\bQA\b/g, 'cu a'],
    [/\bOCT\b/g, 'oct'],
    [/\bDEC\b/g, 'dec'],
    [/(^|\s)-1\b/g, '$1menos uno'],
  ],
  en: [
    [/A\.E\.G\.I\.S\.(?=\s+[A-Z]|$)/g, 'Aegis.'],
    [/A\.E\.G\.I\.S\./g, 'Aegis'],
    [/sebastianavb2291@gmail\.com/g, 'sebastian, a, v, b, two, two, nine, one, at gmail dot com'],
    [/11\/22\/63/g, 'eleven, twenty-two, sixty-three'],
    [/\bSteamops\b/g, 'Steam ops'],
    [/\bSebastián Alejandro Velásquez Bonilla\b/g, 'Sebastian Alehandro Velaskez Boneeya'],
    [/\bVelasquez\b/g, 'Velaskez'],
    [/\bstyled-components\b/g, 'styled components'],
    [/\bWebGL\b/g, 'Web G L'],
    [/\bVite\b/g, 'Veet'],
    [/\bCI\/CD\b/g, 'C I, C D'],
    [/\.NET Core\b/g, 'dot net core'],
    [/\bNestJS\b/g, 'Nest J S'],
    [/\bNext\.js\b/g, 'Next J S'],
    [/\bNode\.js\b/g, 'Node J S'],
    [/\bVue\.js\b/g, 'View J S'],
    [/\bThree\.js\b/g, 'Three J S'],
    [/\bFastAPI\b/g, 'Fast A P I'],
    [/\bLLMs\b/g, 'L L Ms'],
    [/\bSSAS\b/g, 'S S A S'],
    [/\bOLAP\b/g, 'oh lap'],
    [/\bPostgreSQL\b/g, 'Postgres Q L'],
    [/\bMySQL\b/g, 'My S Q L'],
    [/\bSQL Server\b/g, 'sequel server'],
    [/\bchatgpt\b/gi, 'Chat G P T'],
    [/\brest apis\b/gi, 'REST A P Is'],
    [/\bSolurollos\b/g, 'Soloo roh yos'],
    [/\bMarevi\b/g, 'Mah reh vee'],
    [/\bAransasú\b/g, 'Aransasoo'],
    [/\bUniversidad de San Carlos de Guatemala\b/g, 'the University of San Carlos, Guatemala'],
    [/\bQA\b/g, 'Q A'],
    [/\bOCT\b/g, 'Oct'],
    [/\bDEC\b/g, 'Dec'],
    [/(^|\s)-1\b/g, '$1minus one'],
  ],
};

export function pronounce(text: string, lang: Lang) {
  return RULES[lang].reduce((s, [pattern, said]) => s.replace(pattern, said), text);
}
