import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

const LINKS = {
  source: "https://github.com/jarco-dev/jairco",
  support: "https://discord.gg/Tzmf4x2UFt",
  terms: "https://jairco.jarco.dev/terms-of-service",
  privacy: "https://jairco.jarco.dev/privacy-policy",
} as const;

export class AboutMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly onlineSince: Date,
  ) {}

  build(): MessageResponse {
    const buttons = (Object.keys(LINKS) as (keyof typeof LINKS)[]).map((link) =>
      new ButtonBuilder()
        .setLabel(this.t.get(`commands.about.result.${link}`))
        .setStyle(ButtonStyle.Link)
        .setURL(LINKS[link]),
    );
    return new PanelMessage({
      title: this.t.get("commands.about.result.title"),
      body: this.t.get("commands.about.result.description", {
        uptime: formatDate(this.onlineSince, "R"),
      }),
      rows: [new ActionRowBuilder<ButtonBuilder>().addComponents(buttons)],
    }).build();
  }
}
