import { userMention } from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";

const LEADERBOARD_PAGE_SIZE = 10;

export function buildLeaderboard(
  t: LocaleTranslator,
  { items, page }: Page<{ userDiscordId: string; value: number }>,
): string {
  if (items.length === 0) return t.get("shared.noLeaderboard");
  return items
    .map(({ userDiscordId, value }, index) => {
      const rank = page * LEADERBOARD_PAGE_SIZE + index + 1;
      return `**${rank}.** ${userMention(userDiscordId)} - ${Number(value.toFixed(2))}`;
    })
    .join("\n");
}
