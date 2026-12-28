import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

export abstract class PageButton extends ButtonHandler {
  abstract readonly direction: "previous" | "next";

  static buildRow(
    names: { previous: string; select: string; next: string },
    stateId: string,
    page: number,
    pageCount: number,
  ): ActionRowBuilder<ButtonBuilder> {
    return new ActionRowBuilder<ButtonBuilder>().addComponents(
      PageButton.buildButton(names.previous, "previous", stateId).setDisabled(
        page <= 0,
      ),
      PageSelectButton.build(names.select, stateId, page, pageCount),
      PageButton.buildButton(names.next, "next", stateId).setDisabled(
        page >= pageCount - 1,
      ),
    );
  }

  private static buildButton(
    name: string,
    direction: "previous" | "next",
    stateId?: string,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setEmoji(direction === "previous" ? "◀️" : "▶️")
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(_t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return PageButton.buildButton(this.name, this.direction, stateId);
  }

  getUseState(): boolean {
    return true;
  }
}
