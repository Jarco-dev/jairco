import {
  type ChatInputCommandInteraction,
  SlashCommandBuilder,
  type SlashCommandOptionsOnlyBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { BasicContainerMessage } from "@/shared/presenter/discord/messages/shared/BasicContainerMessage.ts";

@injectable()
export class PingCommand extends CommandHandler<SlashCommandOptionsOnlyBuilder> {
  getBuilder(): SlashCommandOptionsOnlyBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.ping.builder",
    );

    return new SlashCommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"))
      .addBooleanOption((option) =>
        option
          .setName(t("explain.name"))
          .setNameLocalizations(tAll("explain.name"))
          .setDescription(t("explain.description"))
          .setDescriptionLocalizations(tAll("explain.description")),
      );
  }

  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const t = this.translator.forLocale(resolveLocale(i));
    const explain = i.options.getBoolean("explain");
    const wsPing = Math.round(i.client.ws.ping);

    let response: MessageResponse;
    if (!explain) {
      response = new BasicContainerMessage(
        t,
        {
          title: "commands.ping.result.title",
          description: "commands.ping.result.description",
        },
        {
          heartbeat: wsPing.toString(),
        },
      ).build();
    } else {
      response = new BasicContainerMessage(t, {
        title: "commands.ping.explanation.title",
        description: "commands.ping.explanation.description",
      }).build();
    }
    i.reply(response);

    return okRes(undefined);
  }
}
