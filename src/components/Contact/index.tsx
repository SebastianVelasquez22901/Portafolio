import { useRef, useState } from 'react';
import styled from 'styled-components';
import emailjs from '@emailjs/browser';
import { FiCheck, FiCopy, FiMail } from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { usePortfolio } from '../../context/PortfolioContext';
import Silk from '../Silk';
import { H2, satinSheen } from '../ui';
import { mark, useAegisCommand } from '../Aegis/bridge';

const FIELDS = [
  ['name', 'from_name'],
  ['email', 'from_email'],
  ['subject', 'subject'],
  ['message', 'message'],
] as const;

const Wrap = styled.section`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(80px, 11vw, 140px) 24px;
  @media (max-width: 640px) {
    padding-inline: 16px;
  }
`;

const SilkLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: -2;
`;

const Veil = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(180deg, #0b0e1a 0%, rgba(11, 14, 26, 0.35) 22%, rgba(11, 14, 26, 0.35) 78%, #0b0e1a 100%),
    linear-gradient(90deg, rgba(11, 14, 26, 0.7) 0%, rgba(11, 14, 26, 0.2) 60%);
`;

const Layout = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: clamp(32px, 6vw, 72px);
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Pitch = styled.div`
  display: grid;
  gap: 20px;
  justify-items: start;
  h2 {
    font-size: clamp(2.75rem, 7vw, 5rem);
    font-weight: 600;
    letter-spacing: -0.035em;
  }
`;

const PitchText = styled.p`
  max-width: 40ch;
  font-size: 1.125rem;
  color: ${({ theme }) => theme.text};
`;

const Direct = styled.div`
  margin-top: 12px;
  display: grid;
  gap: 14px;
  width: 100%;
  h3 {
    font-size: 0.9375rem;
    font-weight: 700;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const EmailRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
`;

const EmailLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: clamp(1.25rem, 2.6vw, 1.625rem);
  color: ${({ theme }) => theme.text};
  overflow-wrap: anywhere;
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => theme.accent};
  text-underline-offset: 0.25em;
  svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.accent};
  }
`;

const SmallButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(11, 14, 26, 0.5);
  color: ${({ theme }) => theme.text};
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Profiles = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 18px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.lineStrong};
    background: rgba(11, 14, 26, 0.5);
    color: ${({ theme }) => theme.text};
    font-weight: 700;
    text-decoration: none;
    &:hover {
      border-color: ${({ theme }) => theme.accent};
    }
  }
`;

const Form = styled.form`
  ${satinSheen}
  display: grid;
  gap: 16px;
  padding: clamp(22px, 4vw, 36px);
  border-radius: 24px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(11, 14, 26, 0.86);
  box-shadow: 0 40px 80px -40px rgba(0, 0, 0, 0.9);
`;

const FormTitle = styled.h3`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 500;
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

const Field = styled.label`
  display: grid;
  gap: 8px;
  font-size: 0.9375rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  input,
  textarea {
    width: 100%;
    padding: 13px 16px;
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.lineStrong};
    background: ${({ theme }) => theme.surface};
    font-size: 1rem;
    font-weight: 500;
    color: ${({ theme }) => theme.text};
    transition: border-color 200ms ease, box-shadow 200ms ease;
  }
  textarea {
    resize: vertical;
    min-height: 140px;
  }
  input:focus-visible,
  textarea:focus-visible {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px rgba(252, 163, 17, 0.3);
  }
  input:user-invalid,
  textarea:user-invalid {
    border-color: #ff8a7a;
  }
`;

const Submit = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  border: none;
  border-radius: 999px;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.ink};
  font-size: 1.0625rem;
  font-weight: 800;
  cursor: pointer;
  transition: background-color 200ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
  &:hover {
    background: ${({ theme }) => theme.accentSoft};
  }
  &:active {
    transform: scale(0.99);
  }
  &:disabled {
    cursor: progress;
    opacity: 0.75;
  }
`;

const Status = styled.p<{ $tone: 'success' | 'error' }>`
  padding: 12px 16px;
  border-radius: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  background: ${({ $tone }) => ($tone === 'success' ? 'rgba(76, 175, 120, 0.18)' : 'rgba(255, 138, 122, 0.16)')};
  border: 1px solid ${({ $tone }) => ($tone === 'success' ? 'rgba(76, 175, 120, 0.55)' : 'rgba(255, 138, 122, 0.55)')};
  a {
    color: ${({ theme }) => theme.accent};
    font-weight: 700;
  }
`;

type FormState = 'idle' | 'sending' | 'success' | 'error';

const Contact = () => {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<FormState>('idle');
  const [copied, setCopied] = useState(false);
  const { constants } = usePortfolio();
  const { Bio } = constants;
  const t = constants.copy.contact;

  const submit = async () => {
    if (!form.current || state === 'sending') return false;
    setState('sending');
    try {
      await emailjs.sendForm('service_4skexes', 'template_yyr8hu5', form.current, 'b5Qpaip6jUCMtL4Uq');
      form.current.reset();
      setState('success');
      return true;
    } catch {
      // Keep what the visitor typed so nothing is lost.
      setState('error');
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submit();
  };

  // A.E.G.I.S. can write into the form and, once the visitor says yes, send it.
  useAegisCommand('contact.fill', (p) => {
    const f = form.current;
    if (!f) return;
    for (const [key, name] of FIELDS) {
      const field = f.elements.namedItem(name);
      const value = p[key];
      if (typeof value === 'string' && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        field.value = value;
      }
    }
    mark(f);
    return true;
  });
  useAegisCommand('contact.send', async () => {
    const f = form.current;
    if (!f) return { ok: false };
    if (!f.checkValidity()) {
      f.reportValidity();
      return { ok: false, invalid: true };
    }
    return { ok: await submit() };
  });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(Bio.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${Bio.email}`;
    }
  };

  return (
    <Wrap id="contact" aria-labelledby="contact-title">
      <SilkLayer>
        <Silk speed={3} scale={1} color="#1D4E89" noiseIntensity={1.5} rotation={0} />
      </SilkLayer>
      <Veil aria-hidden="true" />
      <Layout>
        <Pitch>
          <H2 id="contact-title">{t.title}</H2>
          <PitchText>{t.intro}</PitchText>
          <Direct>
            <h3>{t.directTitle}</h3>
            <EmailRow>
              <EmailLink href={`mailto:${Bio.email}`}>
                <FiMail aria-hidden="true" />
                {Bio.email}
              </EmailLink>
              <SmallButton type="button" onClick={copyEmail}>
                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                {copied ? t.copied : t.copy}
              </SmallButton>
            </EmailRow>
            <Profiles>
              <li>
                <a href={Bio.linkedin} target="_blank" rel="noopener noreferrer">
                  <FaLinkedinIn aria-hidden="true" /> LinkedIn
                </a>
              </li>
              <li>
                <a href={Bio.github} target="_blank" rel="noopener noreferrer">
                  <FaGithub aria-hidden="true" /> GitHub
                </a>
              </li>
            </Profiles>
            <span className="sr-only" aria-live="polite">
              {copied ? t.copied : ''}
            </span>
          </Direct>
        </Pitch>

        <Form ref={form} onSubmit={handleSubmit} aria-labelledby="form-title">
          <FormTitle id="form-title">{t.formTitle}</FormTitle>
          <Row>
            <Field>
              {t.name}
              <input name="from_name" autoComplete="name" required maxLength={120} />
            </Field>
            <Field>
              {t.email}
              <input name="from_email" type="email" autoComplete="email" inputMode="email" required maxLength={160} />
            </Field>
          </Row>
          <Field>
            {t.subject}
            <input name="subject" required maxLength={160} />
          </Field>
          <Field>
            {t.message}
            <textarea name="message" rows={5} required maxLength={4000} />
          </Field>
          <Submit type="submit" disabled={state === 'sending'} aria-busy={state === 'sending'}>
            {state === 'sending' ? t.sending : t.send}
          </Submit>
          <div aria-live="polite">
            {state === 'success' && <Status $tone="success">{t.success}</Status>}
            {state === 'error' && (
              <Status $tone="error" role="alert">
                {t.error} <a href={`mailto:${Bio.email}`}>{Bio.email}</a>.
              </Status>
            )}
          </div>
        </Form>
      </Layout>
    </Wrap>
  );
};

export default Contact;
