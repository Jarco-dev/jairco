import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface CalendarSettingsProps {
  guildId: GuildId;
  enabled: boolean;
  autoDelete: boolean;
}

export type CalendarSettingsChanges = Partial<
  Omit<CalendarSettingsProps, "guildId">
>;

export class CalendarSettings {
  private constructor(private readonly props: CalendarSettingsProps) {}

  static default(guildId: GuildId): CalendarSettings {
    return new CalendarSettings({ guildId, enabled: false, autoDelete: false });
  }

  static unsafe(props: CalendarSettingsProps): CalendarSettings {
    return new CalendarSettings(props);
  }

  update(
    changes: CalendarSettingsChanges,
  ): ResultType<CalendarSettings, AppError> {
    const updated = new CalendarSettings({ ...this.props, ...changes });
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }

  get autoDelete(): boolean {
    return this.props.autoDelete;
  }
}
