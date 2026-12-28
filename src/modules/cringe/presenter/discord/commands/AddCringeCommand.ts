import {
  type ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CringeAdder } from "@/modules/cringe/presenter/discord/services/CringeAdder.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";

@injectable()
export class AddCringeCommand extends CommandHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(CringeAdder) private adder: CringeAdder,
  ) {
    super();
  }

  getBuilder(): SlashCommandSubcommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.cringeAdd.builder",
    );

    return new SlashCommandSubcommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"))
      .addUserOption((option) =>
        option
          .setName(t("user.name"))
          .setNameLocalizations(tAll("user.name"))
          .setDescription(t("user.description"))
          .setDescriptionLocalizations(tAll("user.description"))
          .setRequired(true),
      );
  }

  getGuildOnly(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.AddCringe;
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const { t } = getBuilderTranslator(
      this.translator,
      "commands.cringeAdd.builder",
    );
    return this.adder.add(i, i.options.getUser(t("user.name"), true).id);
  }
}
