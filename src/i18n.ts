import { useSyncExternalStore } from "react";
import { readLocale, subscribeLocale, writeLocale, type Locale } from "./locale.ts";
import { text, type CopyKey } from "./copy.ts";

export function useT() {
  const locale = useSyncExternalStore(subscribeLocale, readLocale, () => "ar" as Locale);
  return { locale, setLocale: writeLocale, t: text };
}

export type { CopyKey };
