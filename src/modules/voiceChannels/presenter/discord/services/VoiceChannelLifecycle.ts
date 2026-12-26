import {
  ChannelType,
  DiscordAPIError,
  type Guild,
  type GuildMember,
  RESTJSONErrorCodes,
  userMention,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceChannelsCreated } from "@/modules/voiceChannels/application/metrics/VoiceChannelMetrics.ts";
import { CreateVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/CreateVoiceChannelUseCase.ts";
import { DeleteVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/DeleteVoiceChannelUseCase.ts";
import { GetOwnedVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetOwnedVoiceChannelUseCase.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetVoiceChannelsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelsUseCase.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import { SetVoiceOwnerPresenceUseCase } from "@/modules/voiceChannels/application/usecases/SetVoiceOwnerPresenceUseCase.ts";
import type { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import {
  buildVoiceOverwrites,
  readOverwrites,
} from "@/modules/voiceChannels/presenter/discord/lib/voiceOverwrites.ts";
import { getHumanIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

/** How long someone gets to arrive in the channel they were moved to. */
const ARRIVAL_TIMEOUT_MS = 5000;

/** Creates channels, and keeps track of who is in them. */
@injectable()
export class VoiceChannelLifecycle {
  private readonly queue = new KeyedQueue();
  private readonly arrivalChecks = new Map<string, NodeJS.Timeout>();

  constructor(
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(CreateVoiceChannelUseCase)
    private createChannel: CreateVoiceChannelUseCase,
    @inject(GetVoiceChannelUseCase) private getChannel: GetVoiceChannelUseCase,
    @inject(GetVoiceChannelsUseCase)
    private getChannels: GetVoiceChannelsUseCase,
    @inject(GetOwnedVoiceChannelUseCase)
    private getOwnedChannel: GetOwnedVoiceChannelUseCase,
    @inject(DeleteVoiceChannelUseCase)
    private deleteChannel: DeleteVoiceChannelUseCase,
    @inject(SetVoiceOwnerPresenceUseCase)
    private setOwnerPresence: SetVoiceOwnerPresenceUseCase,
    @inject(DiTypes.voiceChannels.VoiceChannelSync)
    private channelSync: VoiceChannelSync,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
  ) {}

  async handleJoin(
    member: GuildMember,
    channelId: string,
  ): Promise<ResultType<void, AppError>> {
    const settings = await this.getSettings.execute({
      guildId: member.guild.id,
    });
    if (settings.isErr()) return errRes(settings.error);
    const { enabled, triggerChannelId } = settings.value;
    if (enabled && channelId === triggerChannelId && !member.user.bot)
      return this.queue.run(`${member.guild.id}-${member.id}`, () =>
        this.createFor(member, settings.value),
      );
    return this.handlePresence(member.guild, channelId, member, "joined");
  }

  handleLeave(
    guild: Guild,
    channelId: string,
    member: GuildMember | null,
  ): Promise<ResultType<void, AppError>> {
    return this.handlePresence(guild, channelId, member, "left");
  }

  /** Catches up with everything that happened while the bot was offline. */
  async reconcile(guild: Guild): Promise<ResultType<void, AppError>> {
    const channels = await this.getChannels.execute({ guildId: guild.id });
    if (channels.isErr()) return errRes(channels.error);
    for (const { discordId } of channels.value) {
      const channel = this.findChannel(guild, discordId);
      const updated = channel
        ? await this.refresh(channel)
        : await this.forget(discordId);
      if (updated.isErr()) return errRes(updated.error);
    }

    const settings = await this.getSettings.execute({ guildId: guild.id });
    if (settings.isErr()) return errRes(settings.error);
    const { enabled, triggerChannelId } = settings.value;
    const trigger =
      enabled && triggerChannelId
        ? this.findChannel(guild, triggerChannelId)
        : null;
    if (!trigger) return okRes(undefined);
    for (const userId of await getHumanIds(trigger)) {
      const member = await guild.members.fetch(userId).catch(() => null);
      if (!member) continue;
      const created = await this.handleJoin(member, trigger.id);
      if (created.isErr()) return errRes(created.error);
    }
    return okRes(undefined);
  }

  /** For channels that no longer exist in Discord. */
  async forget(channelId: string): Promise<ResultType<void, AppError>> {
    this.channelSync.forget(channelId);
    await this.channelLogger.forget(channelId);
    return this.deleteChannel.execute({ channelId });
  }

  private async handlePresence(
    guild: Guild,
    channelId: string,
    member: GuildMember | null,
    event: "joined" | "left",
  ): Promise<ResultType<void, AppError>> {
    const channel = this.findChannel(guild, channelId);
    if (!channel) return okRes(undefined);
    const stored = await this.getChannel.execute({ channelId });
    if (stored.isErr()) return errRes(stored.error);
    if (!stored.value) return okRes(undefined);

    const refreshed = await this.refresh(channel);
    if (refreshed.isErr()) return errRes(refreshed.error);
    if (refreshed.value === "updated" && member && !member.user.bot)
      await this.channelLogger.log(channel, event, {
        user: userMention(member.id),
      });
    return okRes(undefined);
  }

  /** Deletes the channel when it's empty, and updates it otherwise. */
  private async refresh(
    channel: VoiceChannel,
  ): Promise<ResultType<"updated" | "deleted", AppError>> {
    const channelId = channel.id;
    const presentIds = await getHumanIds(channel);
    if (presentIds.length > 0) {
      const updated = await this.setOwnerPresence.execute({
        channelId,
        presentIds,
      });
      if (updated.isErr()) return errRes(updated.error);
      await this.channelSync.sync(channel);
      return okRes("updated");
    }

    try {
      await channel.delete();
    } catch (error) {
      const isGone =
        error instanceof DiscordAPIError &&
        error.code === RESTJSONErrorCodes.UnknownChannel;
      if (!isGone) {
        // It stays stored, so it's tried again after a restart
        this.logger.warn("[VoiceChannelLifecycle] Failed to delete channel", {
          error,
          channelId,
        });
        return okRes("deleted");
      }
    }
    const deleted = await this.forget(channelId);
    if (deleted.isErr()) return errRes(deleted.error);
    return okRes("deleted");
  }

  private async createFor(
    member: GuildMember,
    settings: VoiceChannelSettings,
  ): Promise<ResultType<void, AppError>> {
    const { guild } = member;
    // They can already be gone when they join and leave quickly
    if (member.voice.channelId !== settings.triggerChannelId)
      return okRes(undefined);

    const owned = await this.getOwnedChannel.execute({
      guildId: guild.id,
      ownerId: member.id,
    });
    if (owned.isErr()) return errRes(owned.error);
    if (owned.value) {
      const existing = this.findChannel(guild, owned.value.discordId);
      if (existing) return this.move(member, existing, settings);
      const forgotten = await this.forget(owned.value.discordId);
      if (forgotten.isErr()) return errRes(forgotten.error);
    }

    const channel = await this.createInDiscord(member, settings);
    if (!channel) {
      this.metrics.increment(VoiceChannelsCreated, { outcome: "failed" });
      await this.replyCreateFailed(member, settings);
      return okRes(undefined);
    }
    const created = await this.createChannel.execute({
      guildId: guild.id,
      channelId: channel.id,
      ownerId: member.id,
      locked: settings.locked,
      hidden: settings.hidden,
    });
    this.metrics.increment(VoiceChannelsCreated, {
      outcome: created.isOk() ? "created" : "failed",
    });
    if (created.isErr()) {
      await channel.delete().catch(() => undefined);
      return errRes(created.error);
    }
    return this.move(member, channel, settings);
  }

  private async createInDiscord(
    member: GuildMember,
    settings: VoiceChannelSettings,
  ): Promise<VoiceChannel | null> {
    const { guild } = member;
    const category = guild.channels.cache.get(settings.categoryId ?? "");
    if (category?.type !== ChannelType.GuildCategory) return null;
    try {
      return await guild.channels.create({
        type: ChannelType.GuildVoice,
        name: settings.getChannelName(member.displayName),
        parent: category,
        userLimit: settings.userLimit,
        permissionOverwrites: buildVoiceOverwrites({
          base: readOverwrites(category),
          everyoneId: guild.roles.everyone.id,
          botId: guild.client.user.id,
          locked: settings.locked,
          hidden: settings.hidden,
          accessIds: [member.id],
          presentIds: [],
          bannedIds: [],
        }),
      });
    } catch (error) {
      this.logger.warn("[VoiceChannelLifecycle] Failed to create channel", {
        error,
        guildId: guild.id,
      });
      return null;
    }
  }

  /** Moving them triggers handleJoin, which sends the dashboard. */
  private async move(
    member: GuildMember,
    channel: VoiceChannel,
    { triggerChannelId }: VoiceChannelSettings,
  ): Promise<ResultType<void, AppError>> {
    // They can leave or join another channel while theirs is created
    if (member.voice.channelId !== triggerChannelId) {
      const refreshed = await this.refresh(channel);
      if (refreshed.isErr()) return errRes(refreshed.error);
      return okRes(undefined);
    }
    try {
      await member.voice.setChannel(channel);
      this.checkArrival(member, channel);
      return okRes(undefined);
    } catch (error) {
      this.logger.verbose("[VoiceChannelLifecycle] Failed to move member", {
        error,
        channelId: channel.id,
      });
      const refreshed = await this.refresh(channel);
      if (refreshed.isErr()) return errRes(refreshed.error);
      return okRes(undefined);
    }
  }

  /** Discord also accepts the move when they just left, there is no event for the empty channel then. */
  private checkArrival(member: GuildMember, channel: VoiceChannel): void {
    clearTimeout(this.arrivalChecks.get(channel.id));
    const check = async (): Promise<void> => {
      // They are being moved again, which has its own check
      if (this.arrivalChecks.has(channel.id)) return;
      if (!this.findChannel(channel.guild, channel.id)) return;
      if ((await getHumanIds(channel)).length === 0)
        await this.refresh(channel);
    };
    const timeout = setTimeout(() => {
      this.arrivalChecks.delete(channel.id);
      this.queue.run(`${member.guild.id}-${member.id}`, check).catch((error) =>
        this.logger.warn("[VoiceChannelLifecycle] Failed to check arrival", {
          error,
          channelId: channel.id,
        }),
      );
    }, ARRIVAL_TIMEOUT_MS);
    this.arrivalChecks.set(channel.id, timeout);
  }

  private async replyCreateFailed(
    member: GuildMember,
    settings: VoiceChannelSettings,
  ): Promise<void> {
    const { guild } = member;
    const trigger = this.findChannel(guild, settings.triggerChannelId ?? "");
    const t = this.translator.forLocale(resolveLocale(guild));
    await trigger
      ?.send(
        this.notifier.addPing(
          new StatusMessage(
            t,
            StatusMessageType.Error,
            "messages.voice.createFailed",
          ).build(),
          [member.id],
        ),
      )
      .catch(() => undefined);
  }

  private findChannel(guild: Guild, channelId: string): VoiceChannel | null {
    const channel = guild.channels.cache.get(channelId);
    return channel?.type === ChannelType.GuildVoice ? channel : null;
  }
}
