import {
  DiscordAPIError,
  OverwriteType,
  RESTJSONErrorCodes,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import { RestoreVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/RestoreVoiceChannelUseCase.ts";
import { SetVoiceDashboardMessageUseCase } from "@/modules/voiceChannels/application/usecases/SetVoiceDashboardMessageUseCase.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type {
  VoiceBanChanges,
  VoiceChannelSync,
  VoiceSyncOptions,
} from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import {
  buildVoiceOverwrites,
  getBannedIds,
  hasSameOverwrites,
  readOverwrites,
} from "@/modules/voiceChannels/presenter/discord/lib/voiceOverwrites.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { VoiceDashboardMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceDashboardMessage.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
@injectable()
export class VoiceChannelSyncService implements VoiceChannelSync {
  private readonly queue = new KeyedQueue();
  /** What each dashboard shows, to skip updates that change nothing. */
  private readonly rendered = new Map<string, string>();

  constructor(
    @inject(RestoreVoiceChannelUseCase)
    private restoreChannel: RestoreVoiceChannelUseCase,
    @inject(GetVoiceChannelUseCase) private getChannel: GetVoiceChannelUseCase,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(SetVoiceDashboardMessageUseCase)
    private setDashboardMessage: SetVoiceDashboardMessageUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {}

  sync(
    channel: VoiceChannel,
    options: VoiceSyncOptions = {},
  ): Promise<boolean> {
    const { bans = {}, previous } = options;
    return this.queue.run(channel.id, async () => {
      const stored = await this.getChannel.execute({ channelId: channel.id });
      if (stored.isErr()) return false;
      // Deleted in the meantime, so there is nothing left to update
      if (!stored.value) return true;
      const { value } = stored;

      const hasPermissions = await this.attempt(channel, () =>
        this.syncPermissions(channel, value, bans),
      );
      if (!hasPermissions && previous) {
        await this.restoreChannel.execute({ channelId: channel.id, previous });
        return false;
      }
      await this.attempt(channel, () => this.syncDashboard(channel, value));
      return hasPermissions;
    });
  }

  forget(channelId: string): void {
    this.rendered.delete(channelId);
  }

  private async attempt(
    channel: VoiceChannel,
    action: () => Promise<void>,
  ): Promise<boolean> {
    try {
      await action();
      return true;
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        error.code === RESTJSONErrorCodes.UnknownChannel
      )
        return true;
      this.logger.warn("[VoiceChannelSync] Failed to update voice channel", {
        error,
        channelId: channel.id,
        guildId: channel.guild.id,
      });
      return false;
    }
  }

  private async syncPermissions(
    channel: VoiceChannel,
    stored: PersonalVoiceChannel,
    bans: VoiceBanChanges,
  ): Promise<void> {
    const { guild, parent } = channel;
    const current = readOverwrites(channel);
    const bannedIds = [
      ...new Set([...getBannedIds(channel), ...(bans.ban ?? [])]),
    ].filter((id) => !bans.unban?.includes(id));
    const overwrites = buildVoiceOverwrites({
      // Without a category its permissions are unknown, so nobody gets more access than now
      base: parent
        ? readOverwrites(parent)
        : current.filter(({ type }) => type === OverwriteType.Role),
      everyoneId: guild.roles.everyone.id,
      botId: guild.client.user.id,
      locked: stored.locked,
      hidden: stored.hidden,
      accessIds: [
        stored.owner.discordId,
        ...stored.members.map((member) => member.discordId),
      ],
      presentIds: getPresentIds(channel),
      bannedIds,
    });
    if (!hasSameOverwrites(current, overwrites))
      await channel.permissionOverwrites.set(overwrites);
  }

  private async syncDashboard(
    channel: VoiceChannel,
    stored: PersonalVoiceChannel,
  ): Promise<void> {
    const settings = await this.getSettings.execute({
      guildId: channel.guild.id,
    });
    if (settings.isErr()) throw settings.error;
    const message = new VoiceDashboardMessage(
      this.translator.forLocale(resolveLocale(channel.guild)),
      stored,
      {
        name: channel.name,
        userLimit: channel.userLimit,
        bannedIds: getBannedIds(channel),
        claimDelayMinutes: settings.value.claimDelayMinutes,
      },
    ).build();
    const content = JSON.stringify(message.components);
    if (this.rendered.get(channel.id) === content) return;

    const { dashboardMessageId } = stored;
    const isEdited =
      dashboardMessageId !== null &&
      (await this.editDashboard(channel, dashboardMessageId, message));
    if (!isEdited) {
      const dashboard = await channel.send(message);
      const saved = await this.setDashboardMessage.execute({
        channelId: channel.id,
        messageId: dashboard.id,
      });
      if (saved.isErr()) throw saved.error;
    }
    this.rendered.set(channel.id, content);
  }

  /** Returns false when the message was deleted. */
  private async editDashboard(
    channel: VoiceChannel,
    messageId: string,
    { components }: MessageResponse,
  ): Promise<boolean> {
    try {
      await channel.messages.edit(messageId, { components });
      return true;
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        error.code === RESTJSONErrorCodes.UnknownMessage
      )
        return false;
      throw error;
    }
  }
}
