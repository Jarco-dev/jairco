import {
  type AnySelectMenuInteraction,
  channelMention,
  InteractionWebhook,
  MessageFlags,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { VoiceJoinRequestData } from "@/modules/voiceChannels/presenter/discord/states/VoiceJoinRequestState.ts";
import { VoicePendingMoveState } from "@/modules/voiceChannels/presenter/discord/states/VoicePendingMoveState.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

type RequestReply =
  | "notFound"
  | "inside"
  | "ownChannel"
  | "banned"
  | "canJoin"
  | "alreadyRequested"
  | "sent";

type RequestAnswer = "moved" | "accepted" | "denied" | "deniedAndBanned";

/** Tells people what happens with their request. */
@injectable()
export class VoiceRequestFeedback {
  constructor(
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {}

  async reply(
    i: AnySelectMenuInteraction<"cached">,
    type: StatusMessageType,
    key: RequestReply,
    channel?: VoiceChannel,
  ): Promise<void> {
    const message = new StatusMessage(
      this.translator.forLocale(resolveLocale(i)),
      type,
      `messages.voice.request.${key}`,
      channel ? { channel: channelMention(channel.id) } : undefined,
    ).build();
    await i.update(message);
  }

  async sendAnswer(
    { reply, userId }: VoiceJoinRequestData,
    channel: VoiceChannel,
    key: RequestAnswer,
  ): Promise<void> {
    const isAccepted = key === "moved" || key === "accepted";
    const message = new StatusMessage(
      this.translator.forLocale(reply.locale),
      isAccepted ? StatusMessageType.Success : StatusMessageType.Error,
      `messages.voice.request.${key}`,
      {
        channel: channelMention(channel.id),
        minutes: VoicePendingMoveState.ttlSeconds / 60,
      },
    ).build();
    const { applicationId, token } = reply;
    await new InteractionWebhook(channel.client, applicationId, token)
      .send({
        ...this.notifier.addPing(message, [userId]),
        flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
      })
      .catch((error) =>
        this.logger.warn("[VoiceRequestFeedback] Failed to send answer", {
          error,
        }),
      );
  }
}
