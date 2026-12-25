import {
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MessageFlags,
} from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

export class InviteMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly url: string,
  ) {}

  build(): MessageResponse {
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) =>
        c.setContent(this.t.get("commands.invite.result.description")),
      )
      .addActionRowComponents((row) =>
        row.addComponents(
          new ButtonBuilder()
            .setLabel(this.t.get("commands.invite.result.button"))
            .setStyle(ButtonStyle.Link)
            .setURL(this.url),
        ),
      );
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }
}
