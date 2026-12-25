import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface WelcomeSettingsProps {
  guildId: GuildId;
  enabled: boolean;
  channelId: string | null;
  message: string | null;
}

export type WelcomeSettingsChanges = Partial<
  Omit<WelcomeSettingsProps, "guildId">
>;

export class WelcomeSettings {
  private constructor(private readonly props: WelcomeSettingsProps) {}

  static default(guildId: GuildId): WelcomeSettings {
    return new WelcomeSettings({
      guildId,
      enabled: false,
      channelId: null,
      message: null,
    });
  }

  static unsafe(props: WelcomeSettingsProps): WelcomeSettings {
    return new WelcomeSettings(props);
  }

  /** The feature can only be enabled when this is true. */
  get isComplete(): boolean {
    return this.props.channelId !== null && this.props.message !== null;
  }

  update(
    changes: WelcomeSettingsChanges,
  ): ResultType<WelcomeSettings, AppError> {
    const updated = new WelcomeSettings({ ...this.props, ...changes });
    if (updated.enabled && !updated.isComplete) {
      if (changes.enabled)
        return errRes(AppError.validation("Settings are incomplete"));
      return okRes(new WelcomeSettings({ ...updated.props, enabled: false }));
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

  get message(): string | null {
    return this.props.message;
  }
}
