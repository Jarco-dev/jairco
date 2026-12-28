import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { DeleteCringeUseCase } from "@/modules/cringe/application/usecases/DeleteCringeUseCase.ts";
import { ResetUserCringesUseCase } from "@/modules/cringe/application/usecases/ResetUserCringesUseCase.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CringeConfirmButton extends ButtonHandler {
  static readonly NAME = "cringeConfirm";
  readonly name = CringeConfirmButton.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel) private panel: Panel<CringePanelData>,
    @inject(DeleteCringeUseCase) private deleteCringe: DeleteCringeUseCase,
    @inject(ResetUserCringesUseCase)
    private resetCringes: ResetUserCringesUseCase,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    action: "delete" | "reset" = "delete",
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(CringeConfirmButton.NAME, stateId).encoded)
      .setLabel(
        t.get(
          action === "delete"
            ? "messages.cringe.delete"
            : "messages.cringe.reset",
        ),
      )
      .setStyle(ButtonStyle.Danger);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return CringeConfirmButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageCringe;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const { confirming, cringeId, userId, direction } = state.value.data;

    if (confirming === "delete" && cringeId !== null) {
      const deleted = await this.deleteCringe.execute({
        guildId: i.guildId,
        cringeId,
      });
      if (deleted.isErr()) return errRes(deleted.error);
    } else if (confirming === "reset" && userId) {
      const reset = await this.resetCringes.execute({
        guildId: i.guildId,
        userId,
        direction,
      });
      if (reset.isErr()) return errRes(reset.error);
    }
    return this.panel.update(i, stateId, {
      page: 0,
      cringeId: null,
      confirming: null,
    });
  }
}
