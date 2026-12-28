import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface CringeSettingsProps {
  guildId: GuildId;
  enabled: boolean;
}

export type CringeSettingsChanges = Partial<
  Omit<CringeSettingsProps, "guildId">
>;

export class CringeSettings {
  private constructor(private readonly props: CringeSettingsProps) {}

  static default(guildId: GuildId): CringeSettings {
    return new CringeSettings({ guildId, enabled: false });
  }

  static unsafe(props: CringeSettingsProps): CringeSettings {
    return new CringeSettings(props);
  }

  update(changes: CringeSettingsChanges): ResultType<CringeSettings, AppError> {
    const updated = new CringeSettings({ ...this.props, ...changes });
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }
}
