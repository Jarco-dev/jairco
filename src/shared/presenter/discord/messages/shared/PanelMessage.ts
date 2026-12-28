import type { MessageActionRowComponentBuilder } from "discord.js";
import {
  type ActionRowBuilder,
  ContainerBuilder,
  MessageFlags,
  SeparatorBuilder,
} from "discord.js";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

interface PanelMessageOptions {
  title: string;
  heading?: string;
  body: string;
  rows: ActionRowBuilder<MessageActionRowComponentBuilder>[];
}

export class PanelMessage implements BaseMessage {
  constructor(private readonly options: PanelMessageOptions) {}

  build(): MessageResponse {
    const { title, heading, body, rows } = this.options;
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) => c.setContent(`## ${title}`))
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents((c) =>
        c.setContent(heading ? `### ${heading}\n${body}` : body),
      );

    if (rows.length > 0) container.addActionRowComponents(rows);

    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }
}
