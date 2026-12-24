import type {
  TranslationKey,
  TranslationKeyWithin,
  TranslationPrefix,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import {
  DEFAULT_LOCALE,
  type SupportedLocale,
} from "@/shared/application/translation/locales.ts";

export function getBuilderTranslator<const P extends TranslationPrefix>(
  translator: Translator,
  prefix: P,
) {
  const get = (locale: SupportedLocale, key: TranslationKeyWithin<P>): string =>
    translator.forLocale(locale).get(`${prefix}.${key}` as TranslationKey);

  return {
    t: (key: TranslationKeyWithin<P>): string => get(DEFAULT_LOCALE, key),
    tAll: (key: TranslationKeyWithin<P>): Record<SupportedLocale, string> => ({
      "en-US": get("en-US", key),
      nl: get("nl", key),
    }),
  };
}
