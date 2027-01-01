import {
  type AnySelectMenuInteraction,
  type ButtonInteraction,
  ChannelType,
  type ChatInputCommandInteraction,
  type GuildMember,
  MessageFlags,
  userMention,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import {
  VoiceJoinRequestAnswers,
  VoiceJoinRequests,
} from "@/modules/voiceChannels/application/metrics/VoiceChannelMetrics.ts";
import { GetVoiceChannelsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelsUseCase.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import { UpdateVoiceAccessUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceAccessUseCase.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import type {
  VoiceJoinRequester,
  VoiceRequestAnswer,
} from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceJoinRequester.ts";
import { getBannedIds } from "@/modules/voiceChannels/presenter/discord/lib/voiceOverwrites.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { formatUserListChanges } from "@/modules/voiceChannels/presenter/discord/lib/voiceUserList.ts";
import { VoiceJoinRequestMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceJoinRequestMessage.ts";
import { VoiceRequestPanelMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceRequestPanelMessage.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import {
  type VoiceContext,
  VoiceContextResolver,
} from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceModerator } from "@/modules/voiceChannels/presenter/discord/services/VoiceModerator.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import { VoiceRequestFeedback } from "@/modules/voiceChannels/presenter/discord/services/VoiceRequestFeedback.ts";
import {
  getJoinRequestId,
  VoiceJoinRequestState,
} from "@/modules/voiceChannels/presenter/discord/states/VoiceJoinRequestState.ts";
import {
  getPendingMoveId,
  VoicePendingMoveState,
} from "@/modules/voiceChannels/presenter/discord/states/VoicePendingMoveState.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

const CHANNEL_LIMIT = 25;

@injectable()
export class VoiceJoinRequesterService implements VoiceJoinRequester {
  constructor(
    @inject(GetVoiceChannelUseCase) private getChannel: GetVoiceChannelUseCase,
    @inject(GetVoiceChannelsUseCase)
    private getChannels: GetVoiceChannelsUseCase,
    @inject(UpdateVoiceAccessUseCase)
    private updateAccess: UpdateVoiceAccessUseCase,
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.voiceChannels.VoiceChannelSync)
    private channelSync: VoiceChannelSync,
    @inject(VoiceModerator) private moderator: VoiceModerator,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(VoiceRequestFeedback) private feedback: VoiceRequestFeedback,
    @inject(StateService) private states: StateService,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GuildTranslator) private guildTranslator: GuildTranslator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
  ) {}

  async open(
    i: ChatInputCommandInteraction<"cached">,
  ): Promise<ResultType<void, AppError>> {
    const t = this.translator.forLocale(resolveLocale(i));
    const stored = await this.getChannels.execute({ guildId: i.guildId });
    if (stored.isErr()) return errRes(stored.error);
    const member = await i.guild.members.fetch(i.user.id);
    const channels = stored.value
      .map((value) => ({
        channel: this.findVisible(member, value.discordId),
        isOwner: value.isOwner(member.id),
      }))
      .flatMap(({ channel, isOwner }) =>
        channel && (isOwner || !getBannedIds(channel).includes(member.id))
          ? [{ channel, mustAsk: this.mustAsk(member, channel, isOwner) }]
          : [],
      )
      // The menu has a limit, so the ones they can't join yet go first
      .sort((a, b) => Number(b.mustAsk) - Number(a.mustAsk))
      .slice(0, CHANNEL_LIMIT)
      .map(({ channel: { id, name } }) => ({ id, name }));
    if (channels.length === 0) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.voice.request.empty",
      );
      return okRes(undefined);
    }
    await i.reply({
      ...new VoiceRequestPanelMessage(t, channels).build(),
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
    return okRes(undefined);
  }

  async request(
    i: AnySelectMenuInteraction<"cached">,
    channelId: string,
  ): Promise<ResultType<void, AppError>> {
    const member = await i.guild.members.fetch(i.user.id);
    const channel = this.findVisible(member, channelId);
    const stored = channel
      ? await this.getChannel.execute({ channelId: channel.id })
      : okRes<null, AppError>(null);
    if (stored.isErr()) return errRes(stored.error);
    // Can be hidden or deleted after the menu was opened
    if (!channel || !stored.value)
      return this.reply(i, StatusMessageType.Warning, "notFound");
    if (getPresentIds(channel).includes(member.id))
      return this.reply(i, StatusMessageType.Warning, "inside");
    if (stored.value.isOwner(member.id)) {
      const trigger = await this.notifier.findTriggerChannel(member);
      return trigger
        ? this.reply(i, StatusMessageType.Warning, "ownChannel", trigger)
        : this.reply(i, StatusMessageType.Success, "canJoin", channel);
    }
    if (getBannedIds(channel).includes(member.id))
      return this.reply(i, StatusMessageType.Error, "banned", channel);
    if (this.canJoin(member, channel))
      return this.reply(i, StatusMessageType.Success, "canJoin", channel);

    const stateId = getJoinRequestId(channel.id, member.id);
    const existing = await this.states.get(VoiceJoinRequestState, stateId);
    if (existing.isOk())
      return this.reply(
        i,
        StatusMessageType.Warning,
        "alreadyRequested",
        channel,
      );
    const state = await this.states.set(
      VoiceJoinRequestState,
      {
        channelId: channel.id,
        userId: member.id,
        reply: {
          applicationId: i.applicationId,
          token: i.token,
          locale: resolveLocale(i),
        },
      },
      stateId,
    );
    if (state.isErr()) return errRes(state.error);

    const { value } = stored;
    const presentIds = getPresentIds(channel);
    // Only people in the call can answer
    const managerIds = [
      value.owner.discordId,
      ...value.getUserIds("admin"),
    ].filter((id) => presentIds.includes(id));
    try {
      await channel.send(
        new VoiceJoinRequestMessage(
          await this.guildTranslator.forGuild(i.guildId),
          stateId,
          member.id,
          managerIds,
        ).build(),
      );
    } catch (error) {
      this.logger.warn("[VoiceJoinRequester] Failed to send request", {
        error,
        channelId: channel.id,
      });
      await this.states.consume(VoiceJoinRequestState, state.value);
      return errRes(AppError.internal("Failed to send join request"));
    }
    this.metrics.increment(VoiceJoinRequests, {});
    return this.reply(i, StatusMessageType.Success, "sent", channel);
  }

  async answer(
    i: ButtonInteraction<"cached">,
    stateId: string | undefined,
    answer: VoiceRequestAnswer,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.states.get(VoiceJoinRequestState, stateId);
    if (state.isErr()) return errRes(state.error);
    const { data } = state.value;
    const context = await this.contexts.getManaged(i, data.channelId);
    if (context.isErr()) return errRes(context.error);

    const { channel, stored, actor } = context.value;
    const { userId } = data;
    const isAllowed =
      answer === "accept"
        ? await this.giveAccess(i, context.value, userId)
        : answer === "ban"
          ? await this.prepareBan(i, context.value, userId)
          : okRes<boolean, AppError>(true);
    if (isAllowed.isErr()) return errRes(isAllowed.error);
    if (!isAllowed.value) return okRes(undefined);
    await i.deferUpdate();
    if (answer !== "deny") {
      const isSynced = await this.channelSync.sync(channel, {
        previous: stored,
        bans: answer === "ban" ? { ban: [userId] } : {},
      });
      if (!isSynced) return this.showSyncFailed(i);
    }
    const consumed = await this.states.consume(
      VoiceJoinRequestState,
      state.value,
    );
    if (consumed.isErr()) return errRes(consumed.error);
    this.metrics.increment(VoiceJoinRequestAnswers, { answer });

    const actorMention = userMention(actor.userId);
    if (answer === "accept") {
      await this.showAnswer(i, userId, "acceptedBy");
      const isMoved = await this.move(channel, userId);
      await this.feedback.sendAnswer(
        data,
        channel,
        isMoved ? "moved" : "accepted",
      );
      if (!stored.hasAccess(userId))
        await this.channelLogger.log(channel, "whitelistedChanged", {
          actor: actorMention,
          changes: formatUserListChanges([userId], []),
        });
    } else if (answer === "ban") {
      await this.moderator.disconnect(channel, userId);
      await this.showAnswer(i, userId, "bannedBy");
      await this.feedback.sendAnswer(data, channel, "deniedAndBanned");
      await this.channelLogger.log(channel, "bansChanged", {
        actor: actorMention,
        changes: formatUserListChanges([userId], []),
      });
    } else {
      await this.showAnswer(i, userId, "deniedBy");
      await this.feedback.sendAnswer(data, channel, "denied");
    }
    return okRes(undefined);
  }

  /** Replies when they can't be banned. */
  private async prepareBan(
    i: ButtonInteraction<"cached">,
    context: VoiceContext,
    userId: string,
  ): Promise<ResultType<boolean, AppError>> {
    const isPrepared = await this.moderator.prepareBan(context, userId);
    if (isPrepared.isErr() || isPrepared.value) return isPrepared;
    await replyStatus(
      i,
      this.translator.forLocale(resolveLocale(i)),
      StatusMessageType.Error,
      "messages.voice.cantModerate",
      { users: userMention(userId) },
    );
    return okRes(false);
  }

  private async showSyncFailed(
    i: ButtonInteraction<"cached">,
  ): Promise<ResultType<void, AppError>> {
    await i.followUp({
      ...new StatusMessage(
        this.translator.forLocale(resolveLocale(i)),
        StatusMessageType.Error,
        "messages.voice.syncFailed",
      ).build(),
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
    return okRes(undefined);
  }

  /** Whitelists them, so they can come back too. Replies when that isn't possible. */
  private async giveAccess(
    i: ButtonInteraction<"cached">,
    { channel, stored, actor }: VoiceContext,
    userId: string,
  ): Promise<ResultType<boolean, AppError>> {
    if (stored.hasAccess(userId)) return okRes(true);
    const updated = await this.updateAccess.execute({
      channelId: channel.id,
      actor,
      access: "whitelisted",
      addUserIds: [userId],
      removeUserIds: [],
    });
    if (updated.isErr()) return errRes(updated.error);
    if (updated.value !== "limitReached") return okRes(true);
    await replyStatus(
      i,
      this.translator.forLocale(resolveLocale(i)),
      StatusMessageType.Error,
      "messages.voice.limitReached",
      { max: VOICE_CHANNEL_RULES.MAX_MEMBERS_PER_ACCESS },
    );
    return okRes(false);
  }

  /** Moves them now, or as soon as they join any voice channel. */
  private async move(channel: VoiceChannel, userId: string): Promise<boolean> {
    const { guild } = channel;
    if (guild.voiceStates.cache.get(userId)?.channelId) {
      try {
        const member = await guild.members.fetch(userId);
        await member.voice.setChannel(channel);
        return true;
      } catch (error) {
        this.logger.verbose("[VoiceJoinRequester] Failed to move member", {
          error,
          channelId: channel.id,
        });
      }
    }
    await this.states.set(
      VoicePendingMoveState,
      { channelId: channel.id },
      getPendingMoveId(guild.id, userId),
    );
    return false;
  }

  private async showAnswer(
    i: ButtonInteraction<"cached">,
    userId: string,
    key: "acceptedBy" | "deniedBy" | "bannedBy",
  ): Promise<void> {
    const { components } = new StatusMessage(
      await this.guildTranslator.forGuild(i.guildId),
      key === "acceptedBy"
        ? StatusMessageType.Success
        : StatusMessageType.Error,
      `messages.voice.request.${key}`,
      { actor: userMention(i.user.id), user: userMention(userId) },
    ).build();
    await i.editReply({ components });
  }

  private async reply(
    ...args: Parameters<VoiceRequestFeedback["reply"]>
  ): Promise<ResultType<void, AppError>> {
    await this.feedback.reply(...args);
    return okRes(undefined);
  }

  private findVisible(
    member: GuildMember,
    channelId: string,
  ): VoiceChannel | null {
    const channel = member.guild.channels.cache.get(channelId);
    return channel?.type === ChannelType.GuildVoice &&
      channel.permissionsFor(member).has("ViewChannel")
      ? channel
      : null;
  }

  /** Others can be selected too, they are told why they don't have to ask. */
  private mustAsk(
    member: GuildMember,
    channel: VoiceChannel,
    isOwner: boolean,
  ): boolean {
    return (
      !isOwner &&
      !getPresentIds(channel).includes(member.id) &&
      !this.canJoin(member, channel)
    );
  }

  private canJoin(member: GuildMember, channel: VoiceChannel): boolean {
    const permissions = channel.permissionsFor(member);
    const isFull =
      channel.userLimit > 0 &&
      getPresentIds(channel).length >= channel.userLimit;
    return (
      permissions.has("Connect") && (!isFull || permissions.has("MoveMembers"))
    );
  }
}
