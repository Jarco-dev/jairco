import {
  type ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCountingSettingsUseCase } from "@/modules/counting/application/usecases/GetCountingSettingsUseCase.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class OpenCountingCommand extends CommandHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GetCountingSettingsUseCase)
    private getSettings: GetCountingSettingsUseCase,
    @inject(DiTypes.counting.CountingPanel)
    private panel: Panel<CountingPanelData>,
  ) {
    super();
  }

  getBuilder(): SlashCommandSubcommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.countingOpen.builder",
    );

    return new SlashCommandSubcommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"));
  }

  getGuildOnly(): boolean {
    return true;
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const settings = await this.getSettings.execute({ guildId: i.guildId });
    if (settings.isErr()) return errRes(settings.error);
    if (!settings.value.enabled) {
      const t = this.translator.forLocale(resolveLocale(i));
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "shared.featureDisabled",
      );
      return okRes(undefined);
    }
    return this.panel.open(i, {
      ownerId: i.user.id,
      view: "statistics",
      userId: null,
      page: 0,
    });
  }
}
