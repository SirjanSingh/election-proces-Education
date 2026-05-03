import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { COUNTRIES, getCountry } from '../data/countries.js';
import { STRINGS_EN } from '../data/strings.js';
import { LANGUAGES, getLanguage, translateBatch } from '../lib/translate.js';

const AppCtx = createContext(null);

const STORAGE = {
  country: 'gv:country',
  lang: 'gv:lang',
  theme: 'gv:theme',
};

function detectLang() {
  const saved = localStorage.getItem(STORAGE.lang);
  if (saved && LANGUAGES.find(l => l.code === saved)) return saved;
  const browser = (navigator.language || 'en').slice(0, 2);
  return LANGUAGES.find(l => l.code === browser) ? browser : 'en';
}

export function AppProvider({ children }) {
  const [countryIso, setCountryIso] = useState(() => localStorage.getItem(STORAGE.country) || 'IN');
  const [lang, setLang] = useState(() => detectLang());
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE.theme) || 'dark');
  const [strings, setStrings] = useState(STRINGS_EN);
  const [translating, setTranslating] = useState(false);

  const country = useMemo(() => getCountry(countryIso), [countryIso]);
  const language = useMemo(() => getLanguage(lang), [lang]);

  useEffect(() => { localStorage.setItem(STORAGE.country, countryIso); }, [countryIso]);
  useEffect(() => { localStorage.setItem(STORAGE.lang, lang); }, [lang]);
  useEffect(() => {
    localStorage.setItem(STORAGE.theme, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = language.rtl ? 'rtl' : 'ltr';
  }, [lang, language.rtl]);

  // Translate UI strings whenever language changes
  useEffect(() => {
    let cancelled = false;
    if (lang === 'en') { setStrings(STRINGS_EN); return; }
    setTranslating(true);
    translateBatch(STRINGS_EN, lang)
      .then(d => { if (!cancelled) setStrings(d); })
      .catch(() => { if (!cancelled) setStrings(STRINGS_EN); })
      .finally(() => { if (!cancelled) setTranslating(false); });
    return () => { cancelled = true; };
  }, [lang]);

  const t = useCallback((key, vars) => {
    let s = strings[key] || STRINGS_EN[key] || key;
    if (vars) Object.entries(vars).forEach(([k, v]) => { s = s.replace(`{${k}}`, v); });
    return s;
  }, [strings]);

  const value = {
    country, countryIso, setCountryIso,
    countries: COUNTRIES,
    lang, setLang, language, languages: LANGUAGES,
    theme, setTheme,
    t, translating,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp outside AppProvider');
  return ctx;
}
