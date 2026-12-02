import { createContext, use, useEffect, useState } from "react";
import { LANGS } from "./lang";
import type { Lang } from "./lang";
import { STRINGS } from "./strings";

const LANG_KEY = "poke-buddy:lang";

const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** The saved choice; otherwise German for German-speaking browsers; otherwise English. */
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // storage blocked — fall through to the browser's preference
  }
  const preferred = navigator.languages.map((l) => l.slice(0, 2)).find(isLang);
  return preferred ?? "en";
}

/** The UI language, persisted in localStorage and mirrored to <html lang>. */
export function useLangSetting(): [Lang, (lang: Lang) => void] {
  const [lang, setLang] = useState(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // storage blocked or full; persisting is best-effort
    }
  }, [lang]);
  return [lang, setLang];
}

export const LangContext = createContext<Lang>("en");

/** The current UI language. */
export const useLang = () => use(LangContext);

/** The current language's UI strings. */
export const useT = () => STRINGS[useLang()];
