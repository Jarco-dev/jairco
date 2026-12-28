import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  DEFAULT_LOCALE,
  type SupportedLocale,
} from "@/shared/kernel/values/locales.ts";

interface GuildSettingsProps {
  guildId: GuildId;
  /** Used when the language of the user isn't known. */
  locale: SupportedLocale;
}

export type GuildSettingsChanges = Partial<Omit<GuildSettingsProps, "guildId">>;

export class GuildSettings {
  private constructor(private readonly props: GuildSettingsProps) {}

  static default(guildId: GuildId): GuildSettings {
    return new GuildSettings({ guildId, locale: DEFAULT_LOCALE });
  }

  static unsafe(props: GuildSettingsProps): GuildSettings {
    return new GuildSettings(props);
  }

  update(changes: GuildSettingsChanges): ResultType<GuildSettings, AppError> {
    const updated = new GuildSettings({ ...this.props, ...changes });
    return okRes(updated);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get locale(): SupportedLocale {
    return this.props.locale;
  }
}
