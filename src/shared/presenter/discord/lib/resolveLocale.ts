import type { Guild, Interaction } from "discord.js";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from "@/shared/application/translation/locales.ts";

export function resolveLocale(source: Interaction | Guild): SupportedLocale {
  const locale =
    "preferredLocale" in source ? source.preferredLocale : source.locale;
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as SupportedLocale)
    : DEFAULT_LOCALE;
}
