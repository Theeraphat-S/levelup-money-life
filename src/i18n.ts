import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import th from "./locales/th";

export type Lang = "en" | "th";

const STORAGE_KEY = "levelup.lang";

function detectInitial(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "th") return stored;
  } catch {
    /* ignore */
  }
  if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("th")) return "th";
  return "en";
}

const resources = {
  en: { translation: en },
  th: { translation: th },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: detectInitial(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

function syncDocumentLang(lng: string) {
  if (typeof document !== "undefined") document.documentElement.lang = lng;
}
syncDocumentLang(i18n.language);

i18n.on("languageChanged", (lng) => {
  syncDocumentLang(lng);
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* ignore */
  }
});

export default i18n;
