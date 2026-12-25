import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CringeDirection } from "@/modules/cringe/domain/values/CringeDirection.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CringeDirectionButton extends ButtonHandler {
  static readonly NAME = "cringeDirection";
  readonly name = CringeDirectionButton.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel) private panel: Panel<CringePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    direction: CringeDirection = "received",
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(CringeDirectionButton.NAME, stateId).encoded)
      .setLabel(
        t.get(
          direction === "received"
            ? "messages.cringe.showGiven"
            : "messages.cringe.showReceived",
        ),
      )
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return CringeDirectionButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    return this.panel.update(i, stateId, {
      direction:
        state.value.data.direction === "received" ? "given" : "received",
      page: 0,
    });
  }
}
