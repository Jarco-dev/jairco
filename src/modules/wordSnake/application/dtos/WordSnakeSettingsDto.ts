import type { WordSnakeSettingsChanges } from "@/modules/wordSnake/domain/entities/WordSnakeSettings.ts";

export interface GetWordSnakeSettingsInput {
  guildId: string;
}

export interface UpdateWordSnakeSettingsInput {
  guildId: string;
  changes: WordSnakeSettingsChanges;
}
