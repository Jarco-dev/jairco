export const SUPPORTED_LOCALES = ["en-US", "nl"] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = "en-US";

/** Each language in its own words, so everyone can find theirs. */
export const LOCALE_NAMES: Record<SupportedLocale, string> = {
  "en-US": "English",
  nl: "Nederlands",
};

export function toSupportedLocale(locale: string): SupportedLocale {
  return SUPPORTED_LOCALES.find((value) => value === locale) ?? DEFAULT_LOCALE;
}
