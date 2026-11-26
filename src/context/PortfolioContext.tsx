import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import constantsES from '../data/constants.es';
import constantsEN from '../data/constants.en';
import type { Constants, Lang } from '../types';

interface PortfolioContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  constants: Constants;
}

const STORAGE_KEY = 'portfolio-lang';

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {
    // Storage blocked (private mode): fall back to Spanish.
  }
  return 'es';
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore: the choice still applies for this visit.
    }
  };

  const constants: Constants = lang === 'es' ? constantsES : constantsEN;

  useEffect(() => {
    document.documentElement.lang = lang;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', constants.Bio.lead);
  }, [lang, constants]);

  return (
    <PortfolioContext.Provider value={{ lang, setLang, constants }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
