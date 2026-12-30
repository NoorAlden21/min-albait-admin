export type Locale = "ar" | "en";

const LOCALE_KEY = "minalbait.locale";

let current: Locale = storedLocale();
const listeners = new Set<() => void>();

function storedLocale(): Locale {
  try {
    return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export function readLocale(): Locale {
  return current;
}

export function applyDocument(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  document.title = locale === "ar" ? "من البيت · الإدارة" : "Min Al-Bait Admin";
}

export function writeLocale(locale: Locale) {
  current = locale;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The header still uses the in-memory choice for this page.
  }
  applyDocument(locale);
  for (const listener of listeners) listener();
}

export function subscribeLocale(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function localizedPair(en: string, ar: string): string {
  const primary = current === "ar" ? ar : en;
  const other = current === "ar" ? en : ar;
  return primary.trim() || other.trim();
}
