import type { Message, PartialMessage } from "discord.js";

export const VALIDATION_EMOJIS = { correct: "✅", incorrect: "❌" } as const;

/** True when the bot marked this message as correct before. */
export function isValidated(message: Message | PartialMessage): boolean {
  return message.reactions.cache.get(VALIDATION_EMOJIS.correct)?.me ?? false;
}
