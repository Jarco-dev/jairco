import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface StickerFilterSettingsProps {
  guildId: GuildId;
  enabled: boolean;
}

export type StickerFilterSettingsChanges = Partial<
  Omit<StickerFilterSettingsProps, "guildId">
>;

export class StickerFilterSettings {
  private constructor(private readonly props: StickerFilterSettingsProps) {}

  static default(guildId: GuildId): StickerFilterSettings {
    return new StickerFilterSettings({ guildId, enabled: false });
  }

  static unsafe(props: StickerFilterSettingsProps): StickerFilterSettings {
    return new StickerFilterSettings(props);
  }

  update(
    changes: StickerFilterSettingsChanges,
  ): ResultType<StickerFilterSettings, AppError> {
    const updated = new StickerFilterSettings({ ...this.props, ...changes });
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }
}
