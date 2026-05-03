// Gemini-powered runtime translation with localStorage cache.
// Replaces the need for Google Translate API.

import { askGemini } from './gemini.js';
import { cached } from './cache.js';

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', rtl: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', rtl: false },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', rtl: false },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', rtl: false },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪', rtl: false },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷', rtl: false },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦', rtl: true },
  { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳', rtl: false },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵', rtl: false },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇧🇩', rtl: false },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', rtl: false },
  { code: 'ur', name: 'Urdu', native: 'اردو', flag: '🇵🇰', rtl: true },
];

export function getLanguage(code) {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}

// Batch-translate a dictionary of {key: englishString} into target language.
// Cached per (lang, hash) to avoid repeated Gemini calls.
export async function translateBatch(dict, lang) {
  if (lang === 'en') return dict;
  const keys = Object.keys(dict);
  const hash = btoa(unescape(encodeURIComponent(keys.join('|')))).slice(0, 32);
  return cached(`tr:${lang}:${hash}`, 30 * 24 * 60 * 60 * 1000, async () => {
    const lines = keys.map(k => `${k}=${dict[k]}`).join('\n');
    const prompt = `Translate the values (right side of "=") in the following key=value lines into ${lang}.
Preserve emoji, punctuation, and placeholder tokens like {name} or {country}.
Return ONLY the translated key=value lines, one per line, no commentary.

${lines}`;
    const text = await askGemini({ prompt, model: 'gemini-2.5-flash' });
    const out = { ...dict };
    text.split('\n').forEach(line => {
      const idx = line.indexOf('=');
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k in out && v) out[k] = v;
      }
    });
    return out;
  });
}

// Quick translate of a single string (chatbot output, etc.)
export async function translateOne(text, lang) {
  if (lang === 'en' || !text) return text;
  return cached(`tr1:${lang}:${btoa(unescape(encodeURIComponent(text))).slice(0, 64)}`, 7 * 24 * 60 * 60 * 1000, async () => {
    return askGemini({
      prompt: `Translate the following text into ${lang}. Output ONLY the translation, no preamble.\n\n${text}`,
      model: 'gemini-2.5-flash',
    });
  });
}
