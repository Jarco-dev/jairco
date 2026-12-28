import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { COUNTING_LEADERBOARD_TYPES } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CountingViewSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "countingViewSelect";
  readonly name = CountingViewSelect.NAME;

  constructor(
    @inject(DiTypes.counting.CountingPanel)
    private panel: Panel<CountingPanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    view?: CountingPanelData["view"],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(CountingViewSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectView"))
      .addOptions(
        {
          label: t.get("messages.counting.statistics.title"),
          value: "statistics",
          default: view === "statistics",
        },
        ...COUNTING_LEADERBOARD_TYPES.map((type) => ({
          label: t.get(`messages.counting.leaderboards.${type}`),
          value: type,
          default: view === type,
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return CountingViewSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      view: i.values[0] as CountingPanelData["view"],
      userId: null,
      page: 0,
    });
  }
}
