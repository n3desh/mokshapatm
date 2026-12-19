// i18n registry — to add a new language, import its module here and add
// it to LANGUAGES. The toggle and lookup pick everything up automatically.

import { createContext, useContext, useState, useEffect } from 'react';
import en from './en.js';
import mr from './mr.js';

export const LANGUAGES = { en, mr };
export const DEFAULT_LANG = 'en';

const LangContext = createContext({ lang: DEFAULT_LANG, t: en, setLang: () => {} });

const CHOSEN_KEY = 'mokshapatm.langChosen';

// Ask for the language on the first visit, unless the link or page already
// sets it (?lang=mr, the Marathi mobile page).
const needsLanguageChoice = (initial) => {
  try {
    if (new URLSearchParams(window.location.search).get('lang')) return false;
    if (initial) return false;
    return localStorage.getItem(CHOSEN_KEY) !== '1';
  } catch {
    return false;
  }
};

export function LanguageProvider({ children, initial }) {
  const [askLanguage, setAskLanguage] = useState(() => needsLanguageChoice(initial));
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
    if (!LANGUAGES[next]) return;
    setLangState(next);
    setAskLanguage(false);
    try { localStorage.setItem(CHOSEN_KEY, '1'); } catch {}
  };

  const t = LANGUAGES[lang] || LANGUAGES[DEFAULT_LANG];
  return <LangContext.Provider value={{ lang, setLang, t, askLanguage }}>{children}</LangContext.Provider>;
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
            className={`px-2.5 py-1 text-[11px] font-bold whitespace-nowrap rounded-lg transition-all ${
              isActive ? 'bg-blue-700 text-white shadow' : 'text-blue-900/50 active:scale-95'
            }`}
            aria-pressed={isActive}
          >
            {LANGUAGES[code].label}
          </button>
        );
      })}
    </div>
  );
}
