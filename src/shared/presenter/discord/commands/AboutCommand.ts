import type { SlashCommandOptionsOnlyBuilder } from "discord.js";
import {
  type ChatInputCommandInteraction,
  SlashCommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { AboutMessage } from "@/shared/presenter/discord/messages/AboutMessage.ts";

@injectable()
export class AboutCommand extends CommandHandler<SlashCommandOptionsOnlyBuilder> {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  getBuilder(): SlashCommandOptionsOnlyBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.about.builder",
    );

    return new SlashCommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"));
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const t = this.translator.forLocale(resolveLocale(i));
    await i.reply(new AboutMessage(t, i.client.readyAt).build());
    return okRes(undefined);
  }
}
