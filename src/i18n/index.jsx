// i18n registry — to add a new language, import its module here and add
// it to LANGUAGES. The toggle and lookup pick everything up automatically.

import { createContext, useContext, useState, useEffect } from 'react';
import en from './en.js';
import mr from './mr.js';

export const LANGUAGES = { en, mr };
export const DEFAULT_LANG = 'en';

const LangContext = createContext({ lang: DEFAULT_LANG, t: en, setLang: () => {} });

export function LanguageProvider({ children, initial }) {
  const [lang, setLangState] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const queryLang = new URLSearchParams(window.location.search).get('lang');
        if (queryLang && LANGUAGES[queryLang]) return queryLang;
      }
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('mokshapatm.lang') : null;
      if (saved && LANGUAGES[saved]) return saved;
    } catch {}
    if (initial && LANGUAGES[initial]) return initial;
    return DEFAULT_LANG;
  });

  useEffect(() => {
    try { localStorage.setItem('mokshapatm.lang', lang); } catch {}
  }, [lang]);

  const setLang = (next) => {
    if (LANGUAGES[next]) setLangState(next);
  };

  const t = LANGUAGES[lang] || LANGUAGES[DEFAULT_LANG];
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function LanguageToggle({ className = '' }) {
  const { lang, setLang } = useLang();
  const codes = Object.keys(LANGUAGES);
  return (
    <div className={`flex bg-blue-50 rounded-xl p-0.5 border border-blue-100 ${className}`}>
      {codes.map((code) => {
        const isActive = code === lang;
        return (
          <button
            key={code}
            onClick={() => setLang(code)}
            className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
              isActive ? 'bg-blue-700 text-white shadow' : 'text-blue-900/50 active:scale-95'
            }`}
            aria-pressed={isActive}
          >
            {LANGUAGES[code].name}
          </button>
        );
      })}
    </div>
  );
}
