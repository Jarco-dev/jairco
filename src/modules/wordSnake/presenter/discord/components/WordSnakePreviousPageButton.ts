import type { ButtonInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class WordSnakePreviousPageButton extends PageButton {
  static readonly NAME = "wordSnakePreviousPage";
  readonly name = WordSnakePreviousPageButton.NAME;
  readonly direction = "previous";

  constructor(
    @inject(DiTypes.wordSnake.WordSnakePanel)
    private panel: Panel<WordSnakePanelData>,
  ) {
    super();
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    return this.panel.update(i, stateId, {
      page: Math.max(0, state.value.data.page - 1),
    });
  }
}
