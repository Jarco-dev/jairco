import {
  ContainerBuilder,
  channelMention,
  MessageFlags,
  SeparatorBuilder,
} from "discord.js";
import { VoiceJoinRequestState } from "@/modules/voiceChannels/presenter/discord/states/VoiceJoinRequestState.ts";
import { VoicePendingMoveState } from "@/modules/voiceChannels/presenter/discord/states/VoicePendingMoveState.ts";
import type {
  LocaleTranslator,
  TranslationParams,
} from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

interface VoiceHelpDetails {
  /** The join to create channel, when they can use it. */
  triggerChannelId: string | null;
  claimDelayMinutes: number;
  /** Mentions, so people can click them. */
  commands: Record<"dashboard" | "request" | "logs", string>;
}

const SECTIONS = ["request", "manage", "owner"] as const;

export class VoiceHelpMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly details: VoiceHelpDetails,
  ) {}

  build(): MessageResponse {
    const { t } = this;
    const params = this.getParams();
    const title = t.get("messages.voiceHelp.title");
    const intro = t.get("messages.voiceHelp.intro", params);
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) => c.setContent(`## ${title}\n${intro}`))
      .addSeparatorComponents(new SeparatorBuilder());
    for (const section of SECTIONS) {
      const heading = t.get(`messages.voiceHelp.${section}.title`);
      const body = t.get(`messages.voiceHelp.${section}.body`, params);
      container.addTextDisplayComponents((c) =>
        c.setContent(`**${heading}**\n${body}`),
      );
    }
    container
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents((c) =>
        c.setContent(`-# ${t.get("messages.voiceHelp.logs", params)}`),
      );
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }

  private getParams(): TranslationParams {
    const { t, details } = this;
    const { triggerChannelId, claimDelayMinutes, commands } = details;
    return {
      trigger: triggerChannelId
        ? channelMention(triggerChannelId)
        : t.get("messages.voiceHelp.noTrigger"),
      dashboardCommand: commands.dashboard,
      requestCommand: commands.request,
      logsCommand: commands.logs,
      kickMenu: t.get("contextMenus.kickVoice.name"),
      banMenu: t.get("contextMenus.banVoice.name"),
      claim: t.get("messages.voice.claim"),
      claimDelay: claimDelayMinutes,
      requestMinutes: VoiceJoinRequestState.ttlSeconds / 60,
      moveMinutes: VoicePendingMoveState.ttlSeconds / 60,
    };
  }
}
