import {
  type ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { VoiceLogPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
@injectable()
export class OpenVoiceLogsCommand extends CommandHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
    @inject(DiTypes.voiceChannels.VoiceLogPanel)
    private panel: Panel<VoiceLogPanelData>,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
  ) {
    super();
  }

  getBuilder(): SlashCommandSubcommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.voiceLogs.builder",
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
    const context = await this.contexts.getCurrent(i);
    if (context.isErr()) return errRes(context.error);
    const channelId = context.value.channel.id;
    const lines = await this.channelLogger.getLines(channelId);
    return this.panel.open(i, {
      ownerId: i.user.id,
      channelId,
      lineCount: lines.length,
      openedAt: this.dates.now().getTime(),
      page: 0,
    });
  }
}
