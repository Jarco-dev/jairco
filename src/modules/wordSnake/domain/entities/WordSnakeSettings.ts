import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface WordSnakeSettingsProps {
  guildId: GuildId;
  enabled: boolean;
  channelId: string | null;
}

export type WordSnakeSettingsChanges = Partial<
  Omit<WordSnakeSettingsProps, "guildId">
>;

export class WordSnakeSettings {
  private constructor(private readonly props: WordSnakeSettingsProps) {}

  static default(guildId: GuildId): WordSnakeSettings {
    return new WordSnakeSettings({ guildId, enabled: false, channelId: null });
  }

  static unsafe(props: WordSnakeSettingsProps): WordSnakeSettings {
    return new WordSnakeSettings(props);
  }

  /** The feature can only be enabled when this is true. */
  get isComplete(): boolean {
    return this.props.channelId !== null;
  }

  update(
    changes: WordSnakeSettingsChanges,
  ): ResultType<WordSnakeSettings, AppError> {
    const updated = new WordSnakeSettings({ ...this.props, ...changes });
    if (updated.enabled && !updated.isComplete) {
      if (changes.enabled)
        return errRes(AppError.validation("Settings are incomplete"));
      return okRes(new WordSnakeSettings({ ...updated.props, enabled: false }));
    }
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }

  get channelId(): string | null {
    return this.props.channelId;
  }
}
