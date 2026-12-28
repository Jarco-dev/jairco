import {
  ChannelType,
  type RepliableInteraction,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { VoiceActor } from "@/modules/voiceChannels/domain/values/VoiceActor.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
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
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";
export interface VoiceContext {
  channel: VoiceChannel;
  stored: PersonalVoiceChannel;
  actor: VoiceActor;
}

/** Longer than join requests, those expire by themselves. */
const PANEL_LIFETIME_MS = 15 * 60 * 1000;

/** Finds the voice channel someone is in, because that's the only one they can change. */
@injectable()
export class VoiceContextResolver {
  constructor(
    @inject(GetVoiceChannelUseCase) private getChannel: GetVoiceChannelUseCase,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {}

  /** Also replies when they aren't in the channel. */
  async getCurrent(
    i: RepliableInteraction,
    channelId?: string,
  ): Promise<ResultType<VoiceContext, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));

    const { guild, user } = i;
    const currentId = guild.voiceStates.cache.get(user.id)?.channelId;
    const channel = currentId ? guild.channels.cache.get(currentId) : undefined;
    if (
      channel?.type !== ChannelType.GuildVoice ||
      (channelId && channel.id !== channelId)
    )
      return this.replyNotInChannel(i);
    const stored = await this.getChannel.execute({ channelId: channel.id });
    if (stored.isErr()) return errRes(stored.error);
    if (!stored.value) return this.replyNotInChannel(i);
    if (this.isExpired(i, stored.value))
      return errRes(AppError.expired("Voice panel has expired"));

    const permissions = await this.permissions.getPermissions(i);
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes({
      channel,
      stored: stored.value,
      actor: {
        userId: user.id,
        isManager: permissions.value.has("ManageVoiceChannels"),
      },
    });
  }

  /** Like getCurrent, but only for the owner, admins and managers. */
  async getManaged(
    i: RepliableInteraction,
    channelId?: string,
  ): Promise<ResultType<VoiceContext, AppError>> {
    const context = await this.getCurrent(i, channelId);
    if (context.isErr()) return context;
    const { stored, actor } = context.value;
    if (!stored.canManage(actor)) return errRes(AppError.unauthorized());
    return context;
  }

  /** Only the dashboard in the side chat keeps working, other panels show outdated details. */
  private isExpired(
    i: RepliableInteraction,
    stored: PersonalVoiceChannel,
  ): boolean {
    const message = "message" in i ? i.message : null;
    if (!message || message.id === stored.dashboardMessageId) return false;
    const age = this.dates.now().getTime() - message.createdTimestamp;
    return age > PANEL_LIFETIME_MS;
  }

  private async replyNotInChannel(
    i: RepliableInteraction,
  ): Promise<ResultType<VoiceContext, AppError>> {
    const t = this.translator.forLocale(resolveLocale(i));
    const type = StatusMessageType.Warning;
    const key = "messages.voice.notInChannel";
    if (i.isUserContextMenuCommand())
      await this.notifier.replyToMenu(
        i,
        new StatusMessage(t, type, key).build(),
      );
    else await replyStatus(i, t, type, key);
    return errRes(AppError.unauthorized("Not in this voice channel"));
  }
}
