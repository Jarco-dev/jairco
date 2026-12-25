import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CRINGE_DIRECTIONS } from "@/modules/cringe/domain/values/CringeDirection.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CringeViewSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "cringeViewSelect";
  readonly name = CringeViewSelect.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel) private panel: Panel<CringePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    view?: CringePanelData["view"],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(CringeViewSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectView"))
      .addOptions(
        {
          label: t.get("messages.cringe.statistics.title"),
          value: "statistics",
          default: view === "statistics",
        },
        ...CRINGE_DIRECTIONS.map((direction) => ({
          label: t.get(`messages.cringe.leaderboards.${direction}`),
          value: direction,
          default: view === direction,
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return CringeViewSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      view: i.values[0] as CringePanelData["view"],
      period: "year",
      userId: null,
      page: 0,
      cringeId: null,
      confirming: null,
    });
  }
}
