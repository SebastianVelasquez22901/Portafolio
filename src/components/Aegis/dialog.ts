import type { Constants } from '../../types';
import type { Understanding } from './nlu/nlu.ts';
import type { Entities } from './replies';
import type { Reply } from './brain';

// Conversation state: what was last talked about, and the contact form being written.

export interface ContactDraft {
  step: 'name' | 'email' | 'message' | 'confirm';
  name?: string;
  email?: string;
  message?: string;
}

export interface DialogState {
  last?: { intent: string; entities: Entities };
  contact?: ContactDraft;
  lastUnderstanding?: Understanding;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PREFIX = /^(hola\s*,?\s*)?(me llamo|mi nombre es|soy|my name is|i am|i'm|im)\s+/i;
const CANCEL = /\b(cancela|cancelar|olvidalo|olvídalo|ya no|cancel|never mind|forget it)\b/i;
// While capturing a name, email or message, only explicit words cancel: a bare name
// like "Ana" can look like anything to the classifier.
const HALT = /^(para|detente|alto|basta|stop|salir|exit)[.!]?$/i;

export function startContact(c: Constants, state: DialogState): Reply {
  state.contact = { step: 'name' };
  return {
    text: c.lang === 'es'
      ? 'Con gusto le dejo el mensaje listo para Sebastian. ¿Cuál es su nombre? (Puede decir "cancelar" cuando quiera.)'
      : 'Happy to get a message ready for Sebastian. What is your name? (Say "cancel" at any time.)',
    tools: [],
  };
}

// `intentOf` classifies short answers such as "yes", "no", "send it".
export function continueContact(
  input: string,
  c: Constants,
  state: DialogState,
  intentOf: (text: string) => string,
): Reply {
  const es = c.lang === 'es';
  const draft = state.contact!;
  const text = input.trim();
  const intent = draft.step === 'confirm' ? intentOf(text) : '';

  if (draft.step !== 'confirm' && (CANCEL.test(text) || HALT.test(text))) {
    state.contact = undefined;
    return { text: es ? 'Cancelado. Aquí estaré si cambia de opinión.' : 'Cancelled. I will be here if you change your mind.', tools: [] };
  }

  switch (draft.step) {
    case 'name': {
      draft.name = text.replace(NAME_PREFIX, '').slice(0, 120);
      draft.step = 'email';
      return {
        text: es ? `Gracias, ${draft.name}. ¿A qué correo puede responderle?` : `Thank you, ${draft.name}. Which email can he reply to?`,
        spoken: es ? 'Gracias. ¿A qué correo puede responderle?' : 'Thank you. Which email can he reply to?',
        tools: [],
      };
    }
    case 'email': {
      const email = text.match(/[^\s<>()]+@[^\s<>()]+/)?.[0] ?? text;
      if (!EMAIL.test(email)) {
        return { text: es ? 'Ese correo no parece válido. ¿Me lo repite?' : 'That email does not look valid. Could you repeat it?', tools: [] };
      }
      draft.email = email.slice(0, 160);
      draft.step = 'message';
      return { text: es ? '¿Qué mensaje le dejo a Sebastian?' : 'What message should I leave for Sebastian?', tools: [] };
    }
    case 'message': {
      draft.message = text.slice(0, 4000);
      draft.step = 'confirm';
      const subject = es ? 'Mensaje desde el portafolio (vía A.E.G.I.S.)' : 'Message from the portfolio (via A.E.G.I.S.)';
      return {
        text: es ? 'Así quedó. Lo dejé escrito en el formulario. ¿Lo envío?' : 'Here it is. I wrote it into the form. Shall I send it?',
        block: es
          ? `nombre   ${draft.name}\ncorreo   ${draft.email}\nasunto   ${subject}\nmensaje  ${draft.message}`
          : `name     ${draft.name}\nemail    ${draft.email}\nsubject  ${subject}\nmessage  ${draft.message}`,
        tools: [
          { name: 'scrollTo', section: 'contact' },
          { name: 'fillContact', fields: { name: draft.name!, email: draft.email!, subject, message: draft.message } },
        ],
        suggestions: es ? ['Sí, envíalo', 'No'] : ['Yes, send it', 'No'],
      };
    }
    case 'confirm': {
      if (intent === 'affirm' || intent === 'contact_send') {
        const email = draft.email;
        state.contact = undefined;
        return {
          text: es ? 'Enviando…' : 'Sending…',
          tools: [{ name: 'sendContact' }],
          after: {
            ok: es ? `Listo: mensaje enviado. Sebastian le responderá a ${email}.` : `Done: message sent. Sebastian will reply to ${email}.`,
            spokenOk: es ? 'Listo: mensaje enviado. Sebastian le responderá a ese correo.' : 'Done: message sent. Sebastian will reply to that address.',
            fail: es
              ? `No se pudo enviar. El formulario quedó lleno: puede revisarlo y enviarlo usted, o escribirle a ${c.Bio.email}.`
              : `It could not be sent. The form is still filled in: you can review and send it yourself, or write to ${c.Bio.email}.`,
          },
        };
      }
      if (intent === 'deny' || intent === 'stop' || CANCEL.test(text)) {
        state.contact = undefined;
        return {
          text: es ? 'No lo envío. El formulario queda lleno por si quiere revisarlo.' : 'Not sending it. The form stays filled in if you want to review it.',
          tools: [],
        };
      }
      return { text: es ? '¿Lo envío? Responda sí o no.' : 'Shall I send it? Answer yes or no.', tools: [], suggestions: es ? ['Sí', 'No'] : ['Yes', 'No'] };
    }
  }
}
