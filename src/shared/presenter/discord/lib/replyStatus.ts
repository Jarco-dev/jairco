import { MessageFlags, type RepliableInteraction } from "discord.js";
import type {
  LocaleTranslator,
  TranslationKey,
  TranslationParams,
} from "@/shared/application/interfaces/Translator.ts";
import {
  StatusMessage,
  type StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

export async function replyStatus(
  i: RepliableInteraction,
  t: LocaleTranslator,
  type: StatusMessageType,
  key: TranslationKey,
  params?: TranslationParams,
): Promise<void> {
  await i.reply({
    ...new StatusMessage(t, type, key, params).build(),
    flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    allowedMentions: { parse: [] },
  });
}
