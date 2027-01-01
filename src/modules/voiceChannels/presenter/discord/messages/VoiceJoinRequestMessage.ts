import {
  ContainerBuilder,
  MessageFlags,
  TextDisplayBuilder,
  userMention,
} from "discord.js";
import { AcceptVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/AcceptVoiceRequestButton.ts";
import { BanVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/BanVoiceRequestButton.ts";
import { DenyVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/DenyVoiceRequestButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";
export class VoiceJoinRequestMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly userId: string,
    /** The owner and the admins who are in the call, can be empty. */
    private readonly managerIds: string[],
  ) {}

  build(): MessageResponse & { allowedMentions: { users: string[] } } {
    const { t, stateId, managerIds } = this;
    const request = t.get("messages.voice.request.incoming", {
      user: userMention(this.userId),
    });
    // Discord doesn't accept an empty text
    const ping =
      managerIds.length > 0
        ? [
            new TextDisplayBuilder().setContent(
              managerIds.map((id) => userMention(id)).join(" "),
            ),
          ]
        : [];
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) => c.setContent(request))
      .addActionRowComponents((row) =>
        row.addComponents(
          AcceptVoiceRequestButton.build(t, stateId),
          DenyVoiceRequestButton.build(t, stateId),
          BanVoiceRequestButton.build(t, stateId),
        ),
      );
    return {
      components: [...ping, container],
      flags: [MessageFlags.IsComponentsV2],
      allowedMentions: { users: managerIds },
    };
  }
}
