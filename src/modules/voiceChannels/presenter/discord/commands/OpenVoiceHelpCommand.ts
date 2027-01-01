import {
  type ChatInputCommandInteraction,
  chatInputApplicationCommandMention,
  MessageFlags,
  SlashCommandSubcommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { VoiceHelpMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceHelpMessage.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
@injectable()
export class OpenVoiceHelpCommand extends CommandHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
  ) {
    super();
  }

  getBuilder(): SlashCommandSubcommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.voiceHelp.builder",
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
    const trigger = await this.notifier.findTriggerChannel(i.member);
    await i.reply({
      ...new VoiceHelpMessage(this.translator.forLocale(resolveLocale(i)), {
        triggerChannelId: trigger?.id ?? null,
        claimDelayMinutes: settings.value.claimDelayMinutes,
        commands: {
          dashboard: this.mentionCommand(i, "voiceDashboard"),
          request: this.mentionCommand(i, "voiceRequest"),
          logs: this.mentionCommand(i, "voiceLogs"),
        },
      }).build(),
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
    return okRes(undefined);
  }

  /** They are subcommands of the command that was used, so they share its ID. Mentions need the names that aren't translated. */
  private mentionCommand(
    i: ChatInputCommandInteraction,
    key: "voiceDashboard" | "voiceRequest" | "voiceLogs",
  ): string {
    const { t } = getBuilderTranslator(this.translator, "commands");
    return chatInputApplicationCommandMention(
      i.commandName,
      t(`${key}.builder.name`),
      i.commandId,
    );
  }
}
