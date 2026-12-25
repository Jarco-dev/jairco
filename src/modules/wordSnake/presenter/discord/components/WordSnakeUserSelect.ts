import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class WordSnakeUserSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "wordSnakeUserSelect";
  readonly name = WordSnakeUserSelect.NAME;

  constructor(
    @inject(DiTypes.wordSnake.WordSnakePanel)
    private panel: Panel<WordSnakePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    userId?: string | null,
  ): UserSelectMenuBuilder {
    const select = new UserSelectMenuBuilder()
      .setCustomId(CustomId.encode(WordSnakeUserSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectUser"));
    return userId ? select.setDefaultUsers(userId) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return WordSnakeUserSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      view: "user",
      userId: i.values[0] ?? null,
      page: 0,
    });
  }
}
