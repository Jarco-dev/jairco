import type { Interaction } from "discord.js";
import {
  type SupportedLocale,
  toSupportedLocale,
} from "@/shared/kernel/values/locales.ts";

/** The language of the user. Use `GuildTranslator` when there is no interaction. */
export function resolveLocale(i: Interaction): SupportedLocale {
  return toSupportedLocale(i.locale);
}
