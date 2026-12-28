import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";
import { enUS } from "@/shared/infrastructure/translation/catalogs/en-US.ts";
import { nl } from "@/shared/infrastructure/translation/catalogs/nl.ts";
import type { SupportedLocale } from "@/shared/kernel/values/locales.ts";

export const catalogs: Record<SupportedLocale, TranslationCatalog> = {
  "en-US": enUS,
  nl,
};
