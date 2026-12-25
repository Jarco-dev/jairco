import type { StickerFilterSettingsChanges } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";

export interface GetStickerFilterSettingsInput {
  guildId: string;
}

export interface UpdateStickerFilterSettingsInput {
  guildId: string;
  changes: StickerFilterSettingsChanges;
}
