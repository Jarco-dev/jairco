import {
  ChannelType,
  type Guild,
  type GuildMember,
  type Interaction,
  MessageFlags,
  TextDisplayBuilder,
  type UserContextMenuCommandInteraction,
  userMention,
  type VoiceChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { AppErrorMessage } from "@/shared/presenter/discord/messages/shared/AppErrorMessage.ts";

const PUBLIC_MESSAGE_LIFETIME_MS = 5 * 60 * 1000;

/** Pings people in a place they can read. */
@injectable()
export class VoiceNotifier {
  constructor(
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {}

  addPing(
    message: MessageResponse,
    userIds: string[],
  ): MessageResponse & { allowedMentions: { users: string[] } } {
    const ping = new TextDisplayBuilder().setContent(
      userIds.map((id) => userMention(id)).join(" "),
    );
    return {
      ...message,
      components: [ping, ...message.components],
      allowedMentions: { users: userIds },
    };
  }

  /** Context menus reply in the chat that is open, a side chat is hidden for who can't join. */
  canRead(i: Interaction): boolean {
    return (
      !i.inCachedGuild() ||
      !i.channel?.isVoiceBased() ||
      i.channel.permissionsFor(i.member).has("Connect")
    );
  }

  /** Pings the user, also somewhere else when they can't read the reply. */
  async replyToMenu(
    i: UserContextMenuCommandInteraction,
    message: MessageResponse,
  ): Promise<void> {
    const reply = this.addPing(message, [i.user.id]);
    if (i.deferred)
      await i.editReply({ ...reply, flags: MessageFlags.IsComponentsV2 });
    else
      await i.reply({
        ...reply,
        flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
      });
    if (i.guild && !this.canRead(i))
      await this.sendElsewhere(i.guild, i.user.id, message);
  }

  /** Runs a context menu, and replies to the user when it fails. */
  async runMenu(
    i: UserContextMenuCommandInteraction,
    task: () => Promise<ResultType<void, AppError>>,
  ): Promise<ResultType<void, AppError>> {
    const result = await task().catch(
      (error: unknown): ResultType<void, AppError> => {
        this.logger.warn("[VoiceNotifier] Context menu failed", { error });
        return errRes(AppError.internal("Voice context menu failed"));
      },
    );
    if (result.isErr() && !i.replied) {
      const t = this.translator.forLocale(resolveLocale(i));
      await this.replyToMenu(i, new AppErrorMessage(t, result.error).build());
    }
    return result;
  }

  async sendInSideChat(
    channel: VoiceChannel,
    userIds: string[],
    message: MessageResponse,
  ): Promise<void> {
    try {
      await channel.send(this.addPing(message, userIds));
    } catch (error) {
      this.logFailure(error);
    }
  }

  /** Uses the side chat of the join to create channel, or a DM when they can't read that either. */
  async sendElsewhere(
    guild: Guild,
    userId: string,
    message: MessageResponse,
  ): Promise<void> {
    try {
      const member = await guild.members.fetch(userId);
      const channel = await this.findTriggerChannel(member);
      const ping = this.addPing(message, [userId]);
      if (!channel) {
        await member.send(ping);
        return;
      }
      const sent = await channel.send(ping);
      setTimeout(
        () => sent.delete().catch(() => undefined),
        PUBLIC_MESSAGE_LIFETIME_MS,
      ).unref();
    } catch (error) {
      this.logFailure(error);
    }
  }

  /** The join to create channel, when it works and they can join it. */
  async findTriggerChannel(member: GuildMember): Promise<VoiceChannel | null> {
    const { guild } = member;
    const settings = await this.getSettings.execute({ guildId: guild.id });
    if (settings.isErr() || !settings.value.enabled) return null;
    const channel = guild.channels.cache.get(
      settings.value.triggerChannelId ?? "",
    );
    return channel?.type === ChannelType.GuildVoice &&
      channel.permissionsFor(member).has(["ViewChannel", "Connect"])
      ? channel
      : null;
  }

  private logFailure(error: unknown): void {
    this.logger.warn("[VoiceNotifier] Failed to notify", { error });
  }
}
