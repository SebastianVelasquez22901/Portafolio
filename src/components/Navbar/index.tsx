import { useEffect, useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import {
  Header,
  Bar,
  SkipLink,
  NavLogo,
  SPath,
  VPath,
  FlourishPath,
  NavItems,
  NavLink,
  Actions,
  LangSwitch,
  LangButton,
  ModeButton,
  MenuButton,
  MobileMenu,
  MobileLink,
} from './NavbarStyledComponent';
import { usePortfolio } from '../../context/PortfolioContext';
import { useActiveSection } from '../../hooks/useActiveSection';
import type { Lang } from '../../types';
import { command, onCommand } from '../Aegis/bridge';

const SECTION_IDS = ['experience', 'projects', 'skills', 'education', 'contact'] as const;

const SVSignature = () => (
  <svg viewBox="0 0 68 62" width="56" height="44" fill="none" aria-hidden="true" focusable="false">
    <SPath
      pathLength={1}
      d="M 22,7 C 10,3 1,10 4,19 C 7,27 20,26 22,35 C 24,44 13,49 3,45"
      stroke="#7FB0EA"
      strokeWidth={3.5}
      strokeLinecap="round"
    />
    <VPath pathLength={1} d="M 32,7 L 45,45 L 58,7" stroke="#7FB0EA" strokeWidth={3.5} strokeLinecap="round" />
    <FlourishPath pathLength={1} d="M 3,45 C 20,58 44,58 58,45" stroke="#FCA311" strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { lang, setLang, constants } = usePortfolio();
  const { nav } = constants.copy;
  const active = useActiveSection([...SECTION_IDS]);
  const [aegisMode, setAegisMode] = useState(false);

  // A.E.G.I.S. owns the mode; the navbar only asks for it and mirrors it.
  useEffect(() => {
    const off = onCommand('aegis.mode-changed', (p) => setAegisMode(Boolean(p.on)));
    void command('aegis.mode-query').then(([state]) => setAegisMode(Boolean((state as { on?: boolean } | undefined)?.on)));
    return off;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const links = SECTION_IDS.map((id) => ({ id, label: nav[id] }));

  const langSwitch = (
    <LangSwitch role="group" aria-label={lang === 'es' ? 'Idioma' : 'Language'}>
      {(['es', 'en'] as Lang[]).map((code) => (
        <LangButton
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          $active={lang === code}
          onClick={() => {
            setLang(code);
            setIsOpen(false);
          }}
        >
          {code.toUpperCase()}
        </LangButton>
      ))}
    </LangSwitch>
  );

  const modeButton = (
    <ModeButton
      type="button"
      $active={aegisMode}
      aria-pressed={aegisMode}
      title={lang === 'es' ? 'Modo A.E.G.I.S.: la IA conduce a su lado' : 'A.E.G.I.S. mode: the AI drives alongside you'}
      onClick={() => {
        void command('aegis.mode', { toggle: true });
        setIsOpen(false);
      }}
    >
      A.E.G.I.S.
    </ModeButton>
  );

  return (
    <Header>
      <SkipLink href="#main">{nav.skip}</SkipLink>
      <Bar aria-label={lang === 'es' ? 'Principal' : 'Main'}>
        <NavLogo href="#top" aria-label={`Sebastian Velasquez, ${nav.home}`}>
          <SVSignature />
        </NavLogo>
        <NavItems>
          {links.map(({ id, label }) => (
            <li key={id}>
              <NavLink href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                {label}
              </NavLink>
            </li>
          ))}
        </NavItems>
        <Actions>
          {modeButton}
          {langSwitch}
        </Actions>
        <MenuButton
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={nav.menu}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </MenuButton>
      </Bar>
      <MobileMenu id="mobile-menu" hidden={!isOpen}>
        <ul>
          {links.map(({ id, label }) => (
            <li key={id}>
              <MobileLink
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                onClick={() => setIsOpen(false)}
              >
                {label}
              </MobileLink>
            </li>
          ))}
        </ul>
        {modeButton}
        {langSwitch}
      </MobileMenu>
    </Header>
  );
};

export default Navbar;
