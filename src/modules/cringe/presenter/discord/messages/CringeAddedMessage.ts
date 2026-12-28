import {
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MessageFlags,
  TextDisplayBuilder,
  userMention,
} from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

const MAX_CONTENT_LENGTH = 1000;

export class CringeAddedMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly userId: string,
    private readonly count: number,
    private readonly message?: { url: string; content: string },
  ) {}

  /** Only the receiver can be pinged, whatever the quoted message contains. */
  build(): MessageResponse & { allowedMentions: { users: string[] } } {
    const user = userMention(this.userId);
    const params = { user, count: this.count };
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) =>
        c.setContent(`😬 ${this.t.get("messages.cringe.added", params)}`),
      );

    const { message } = this;
    if (message) {
      if (message.content)
        container.addTextDisplayComponents((c) =>
          c.setContent(this.getQuote(message.content)),
        );
      container.addActionRowComponents((row) =>
        row.addComponents(
          new ButtonBuilder()
            .setLabel(this.t.get("messages.cringe.goToMessage"))
            .setStyle(ButtonStyle.Link)
            .setURL(message.url),
        ),
      );
    } else {
      container.addTextDisplayComponents((c) =>
        c.setContent(`-# ${this.t.get("messages.cringe.tip")}`),
      );
    }
    return {
      components: [new TextDisplayBuilder().setContent(user), container],
      flags: [MessageFlags.IsComponentsV2],
      allowedMentions: { users: [this.userId] },
    };
  }

  private getQuote(content: string): string {
    const shown =
      content.length > MAX_CONTENT_LENGTH
        ? `${content.slice(0, MAX_CONTENT_LENGTH)}…`
        : content;
    return shown
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n");
  }
}
