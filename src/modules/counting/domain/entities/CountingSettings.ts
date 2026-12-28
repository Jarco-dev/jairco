import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface CountingSettingsProps {
  guildId: GuildId;
  enabled: boolean;
  channelId: string | null;
}

export type CountingSettingsChanges = Partial<
  Omit<CountingSettingsProps, "guildId">
>;

export class CountingSettings {
  private constructor(private readonly props: CountingSettingsProps) {}

  static default(guildId: GuildId): CountingSettings {
    return new CountingSettings({ guildId, enabled: false, channelId: null });
  }

  static unsafe(props: CountingSettingsProps): CountingSettings {
    return new CountingSettings(props);
  }

  /** The feature can only be enabled when this is true. */
  get isComplete(): boolean {
    return this.props.channelId !== null;
  }

  update(
    changes: CountingSettingsChanges,
  ): ResultType<CountingSettings, AppError> {
    const updated = new CountingSettings({ ...this.props, ...changes });
    if (updated.enabled && !updated.isComplete) {
      if (changes.enabled)
        return errRes(AppError.validation("Settings are incomplete"));
      return okRes(new CountingSettings({ ...updated.props, enabled: false }));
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
