import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { UpdateGuildSettingsUseCase } from "@/modules/guilds/application/usecases/UpdateGuildSettingsUseCase.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import {
  LOCALE_NAMES,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  toSupportedLocale,
} from "@/shared/kernel/values/locales.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class LanguageSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "languageSelect";
  readonly name = LanguageSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateGuildSettingsUseCase)
    private updateSettings: UpdateGuildSettingsUseCase,
  ) {
    super();
  }

  static build(
    _t: LocaleTranslator,
    stateId?: string,
    selected?: SupportedLocale,
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(LanguageSelect.NAME, stateId).encoded)
      .addOptions(
        SUPPORTED_LOCALES.map((locale) => ({
          label: LOCALE_NAMES[locale],
          value: locale,
          default: locale === selected,
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return LanguageSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageLanguage;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const updated = await this.updateSettings.execute({
      guildId: i.guildId,
      changes: { locale: toSupportedLocale(i.values[0]) },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
