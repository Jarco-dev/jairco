import {
  ActionRowBuilder,
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
} from "discord.js";
import type { CringePeriod } from "@/modules/cringe/domain/values/CringePeriod.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

/** Switches the period of the leaderboard, with one button per period. */
export abstract class CringePeriodButton extends ButtonHandler {
  abstract readonly period: CringePeriod;
  protected abstract readonly panel: Panel<CringePanelData>;

  static buildRow(
    t: LocaleTranslator,
    names: Record<CringePeriod, string>,
    stateId: string,
    current: CringePeriod,
  ): ActionRowBuilder<ButtonBuilder> {
    const periods = Object.keys(names) as CringePeriod[];
    return new ActionRowBuilder<ButtonBuilder>().addComponents(
      periods.map((period) =>
        CringePeriodButton.buildButton(t, names[period], period, stateId)
          .setStyle(
            period === current ? ButtonStyle.Primary : ButtonStyle.Secondary,
          )
          .setDisabled(period === current),
      ),
    );
  }

  private static buildButton(
    t: LocaleTranslator,
    name: string,
    period: CringePeriod,
    stateId?: string,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setLabel(t.get(`messages.cringe.periods.${period}`))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return CringePeriodButton.buildButton(t, this.name, this.period, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, { period: this.period, page: 0 });
  }
}
