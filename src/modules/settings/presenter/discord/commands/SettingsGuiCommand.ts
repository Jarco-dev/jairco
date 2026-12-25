import {
  type ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import {
  EMPTY_SELECTION,
  SETTINGS_PAGES,
  type SettingsPage,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";

@injectable()
export class SettingsGuiCommand extends CommandHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  getBuilder(): SlashCommandSubcommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.settingsGui.builder",
    );

    return new SlashCommandSubcommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"))
      .addStringOption((builder) =>
        builder
          .setName(t("feature.name"))
          .setNameLocalizations(tAll("feature.name"))
          .setDescription(t("feature.description"))
          .setDescriptionLocalizations(tAll("feature.description"))
          .addChoices(
            SETTINGS_PAGES.map((page) => {
              const messages = getBuilderTranslator(
                this.translator,
                "messages",
              );
              return {
                name: messages.t(`${page}Settings.title`),
                name_localizations: messages.tAll(`${page}Settings.title`),
                value: page,
              };
            }),
          ),
      );
  }

  getGuildOnly(): boolean {
    return true;
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const { t } = getBuilderTranslator(
      this.translator,
      "commands.settingsGui.builder",
    );
    const page = i.options.getString(t("feature.name")) as SettingsPage | null;
    return this.panel.open(i, {
      ...EMPTY_SELECTION,
      ownerId: i.user.id,
      page: page ?? "overview",
    });
  }
}
