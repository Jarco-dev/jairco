import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface RemindersSettingsProps {
  guildId: GuildId;
  enabled: boolean;
}

export type RemindersSettingsChanges = Partial<
  Omit<RemindersSettingsProps, "guildId">
>;

export class RemindersSettings {
  private constructor(private readonly props: RemindersSettingsProps) {}

  static default(guildId: GuildId): RemindersSettings {
    return new RemindersSettings({ guildId, enabled: false });
  }

  static unsafe(props: RemindersSettingsProps): RemindersSettings {
    return new RemindersSettings(props);
  }

  update(
    changes: RemindersSettingsChanges,
  ): ResultType<RemindersSettings, AppError> {
    const updated = new RemindersSettings({ ...this.props, ...changes });
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }
}
