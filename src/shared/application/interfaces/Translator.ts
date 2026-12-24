import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";
import type { SupportedLocale } from "@/shared/application/translation/locales.ts";
import type { DotPaths } from "@/shared/kernel/types/DotPaths.ts";
import type { DotPrefixes } from "@/shared/kernel/types/DotPrefixes.ts";
import type { DotValue } from "@/shared/kernel/types/DotValue.ts";

export type TranslationKey = DotPaths<TranslationCatalog>;

export type TranslationPrefix = DotPrefixes<TranslationCatalog>;

export type TranslationKeyWithin<P extends TranslationPrefix> = DotPaths<
  DotValue<TranslationCatalog, P>
>;

export type TranslationParams = Record<string, string | number>;

export interface LocaleTranslator {
  get(key: TranslationKey, params?: TranslationParams): string;
}

export interface Translator {
  forLocale(locale: SupportedLocale): LocaleTranslator;
}
