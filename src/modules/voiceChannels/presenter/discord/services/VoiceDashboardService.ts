import {
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type Interaction,
  MessageFlags,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import type {
  VoiceDashboard,
  VoiceUpdateOptions,
} from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { getBannedIds } from "@/modules/voiceChannels/presenter/discord/lib/voiceOverwrites.ts";
import { VoiceDashboardMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceDashboardMessage.ts";
import { VoicePeopleMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoicePeopleMessage.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class VoiceDashboardService implements VoiceDashboard {
  constructor(
    @inject(GetVoiceChannelUseCase) private getChannel: GetVoiceChannelUseCase,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(DiTypes.voiceChannels.VoiceChannelSync)
    private channelSync: VoiceChannelSync,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {}

  open(
    i: ChatInputCommandInteraction,
    channel: VoiceChannel,
  ): Promise<ResultType<void, AppError>> {
    return this.reply(i, channel, "dashboard");
  }

  openPeople(
    i: ButtonInteraction,
    channel: VoiceChannel,
  ): Promise<ResultType<void, AppError>> {
    return this.reply(i, channel, "people");
  }

  async update(
    i: ComponentInteraction,
    channel: VoiceChannel,
    options: VoiceUpdateOptions = {},
  ): Promise<ResultType<boolean, AppError>> {
    // Discord can take longer than the time there is to answer
    if (i.isModalSubmit()) {
      if (!i.isFromMessage())
        return errRes(AppError.validation("Modal wasn't opened from a panel"));
      await i.deferUpdate();
    } else {
      await i.deferUpdate();
    }

    const { previous, bans, view = "dashboard" } = options;
    const isApplied = await this.apply(channel, options.apply);
    const isSynced =
      isApplied && (await this.channelSync.sync(channel, { bans, previous }));
    // Without a previous version, the change itself didn't need the permissions
    if (!isApplied || (!isSynced && previous)) {
      await i.followUp({
        ...new StatusMessage(
          this.getTranslator(i),
          StatusMessageType.Error,
          "messages.voice.syncFailed",
        ).build(),
        flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
      });
      return okRes(false);
    }

    if (view === "none") return okRes(true);
    const stored = await this.getChannel.execute({ channelId: channel.id });
    if (stored.isErr()) return errRes(stored.error);
    // The sync already updated the dashboard in the side chat, for everyone in the language of the server
    if (stored.value && i.message?.id !== stored.value.dashboardMessageId) {
      const message = await this.render(i, channel, stored.value, view);
      if (message.isErr()) return errRes(message.error);
      await i.editReply({ components: message.value.components });
    }
    return okRes(true);
  }

  private async reply(
    i: ChatInputCommandInteraction | ButtonInteraction,
    channel: VoiceChannel,
    view: "dashboard" | "people",
  ): Promise<ResultType<void, AppError>> {
    const stored = await this.getChannel.execute({ channelId: channel.id });
    if (stored.isErr()) return errRes(stored.error);
    if (!stored.value)
      return errRes(AppError.notFound("Voice channel no longer exists"));
    const message = await this.render(i, channel, stored.value, view);
    if (message.isErr()) return errRes(message.error);
    await i.reply({
      ...message.value,
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
    return okRes(undefined);
  }

  private async apply(
    channel: VoiceChannel,
    action?: () => Promise<unknown>,
  ): Promise<boolean> {
    try {
      await action?.();
      return true;
    } catch (error) {
      this.logger.warn("[VoiceDashboard] Failed to change voice channel", {
        error,
        channelId: channel.id,
      });
      return false;
    }
  }

  private async render(
    i: Interaction,
    channel: VoiceChannel,
    stored: PersonalVoiceChannel,
    view: "dashboard" | "people",
  ): Promise<ResultType<MessageResponse, AppError>> {
    const t = this.getTranslator(i);
    const bannedIds = getBannedIds(channel);
    if (view === "people") {
      const present = channel.members
        .filter((member) => member.id !== i.user.id)
        .map((member) => ({ id: member.id, name: member.displayName }));
      return okRes(
        new VoicePeopleMessage(t, stored, bannedIds, present).build(),
      );
    }

    const settings = await this.getSettings.execute({
      guildId: channel.guild.id,
    });
    if (settings.isErr()) return errRes(settings.error);
    return okRes(
      new VoiceDashboardMessage(t, stored, {
        name: channel.name,
        userLimit: channel.userLimit,
        bannedIds,
        claimDelayMinutes: settings.value.claimDelayMinutes,
      }).build(),
    );
  }

  private getTranslator(i: Interaction): LocaleTranslator {
    return this.translator.forLocale(resolveLocale(i));
  }
}
