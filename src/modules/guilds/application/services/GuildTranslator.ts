import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetGuildSettingsUseCase } from "@/modules/guilds/application/usecases/GetGuildSettingsUseCase.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { DEFAULT_LOCALE } from "@/shared/kernel/values/locales.ts";

/** Uses the default language of the server, for when the language of the user isn't known. */
@injectable()
export class GuildTranslator {
  constructor(
    @inject(GetGuildSettingsUseCase)
    private getSettings: GetGuildSettingsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {}

  async forGuild(guildId: string): Promise<LocaleTranslator> {
    const settings = await this.getSettings.execute({ guildId });
    // A message in the wrong language is better than no message
    return this.translator.forLocale(
      settings.isOk() ? settings.value.locale : DEFAULT_LOCALE,
    );
  }
}
