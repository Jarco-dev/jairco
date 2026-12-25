import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { WORD_SNAKE_LEADERBOARD_TYPES } from "@/modules/wordSnake/domain/values/WordSnakeLeaderboardType.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class WordSnakeViewSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "wordSnakeViewSelect";
  readonly name = WordSnakeViewSelect.NAME;

  constructor(
    @inject(DiTypes.wordSnake.WordSnakePanel)
    private panel: Panel<WordSnakePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    view?: WordSnakePanelData["view"],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(WordSnakeViewSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectView"))
      .addOptions(
        {
          label: t.get("messages.wordSnake.statistics.title"),
          value: "statistics",
          default: view === "statistics",
        },
        ...WORD_SNAKE_LEADERBOARD_TYPES.map((type) => ({
          label: t.get(`messages.wordSnake.leaderboards.${type}`),
          value: type,
          default: view === type,
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return WordSnakeViewSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      view: i.values[0] as WordSnakePanelData["view"],
      userId: null,
      page: 0,
    });
  }
}
