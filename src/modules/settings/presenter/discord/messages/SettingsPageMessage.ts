import type { MessageActionRowComponentBuilder } from "discord.js";
import {
  type ButtonBuilder,
  ContainerBuilder,
  MessageFlags,
  SeparatorBuilder,
} from "discord.js";
import { SettingsBackButton } from "@/modules/settings/presenter/discord/components/overview/SettingsBackButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

interface SettingsPageOptions {
  title: string;
  description: string;
  /** Leave out for pages that can't be enabled or disabled. */
  status?: { enabled: boolean; canEnable: boolean; button: ButtonBuilder };
  /** Other settings with a button next to them, shown below the status. */
  toggles?: { text: string; button: ButtonBuilder }[];
  texts?: string[];
  rows?: MessageActionRowComponentBuilder[][];
  /** A second part with its own controls, shown below the rest. */
  section?: { text: string; rows: MessageActionRowComponentBuilder[][] };
}

/** The layout every settings page uses. */
export class SettingsPageMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly options: SettingsPageOptions,
  ) {}

  build(): MessageResponse {
    const {
      title,
      description,
      status,
      texts = [],
      rows = [],
      section,
    } = this.options;
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addSectionComponents((c) =>
        c
          .addTextDisplayComponents((c) =>
            c.setContent(`## ${title}\n${description}`),
          )
          .setButtonAccessory(SettingsBackButton.build(this.t, this.stateId)),
      )
      .addSeparatorComponents(new SeparatorBuilder());

    const toggles = [...(this.options.toggles ?? [])];
    if (status) {
      const key = status.enabled
        ? "enabled"
        : status.canEnable
          ? "disabled"
          : "setupRequired";
      toggles.unshift({
        text: `**${this.t.get("messages.settings.status")}**\n${this.t.get(`messages.settings.${key}`)}`,
        button: status.button,
      });
    }
    for (const { text, button } of toggles) {
      container.addSectionComponents((c) =>
        c
          .addTextDisplayComponents((c) => c.setContent(text))
          .setButtonAccessory(button),
      );
    }
    for (const text of texts)
      container.addTextDisplayComponents((c) => c.setContent(text));
    this.addRows(container, rows);
    if (section) {
      if (toggles.length > 0 || texts.length > 0 || rows.length > 0)
        container.addSeparatorComponents(new SeparatorBuilder());
      container.addTextDisplayComponents((c) => c.setContent(section.text));
      this.addRows(container, section.rows);
    }
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }

  private addRows(
    container: ContainerBuilder,
    rows: MessageActionRowComponentBuilder[][],
  ): void {
    for (const components of rows)
      container.addActionRowComponents((row) => row.addComponents(components));
  }
}
