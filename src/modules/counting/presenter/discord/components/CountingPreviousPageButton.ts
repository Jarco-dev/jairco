import type { ButtonInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CountingPreviousPageButton extends PageButton {
  static readonly NAME = "countingPreviousPage";
  readonly name = CountingPreviousPageButton.NAME;
  readonly direction = "previous";

  constructor(
    @inject(DiTypes.counting.CountingPanel)
    private panel: Panel<CountingPanelData>,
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
