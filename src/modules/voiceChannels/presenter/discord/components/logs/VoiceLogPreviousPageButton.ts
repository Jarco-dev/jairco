import type { ButtonInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceLogPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class VoiceLogPreviousPageButton extends PageButton {
  static readonly NAME = "voiceLogPreviousPage";
  readonly name = VoiceLogPreviousPageButton.NAME;
  readonly direction = "previous";

  constructor(
    @inject(DiTypes.voiceChannels.VoiceLogPanel)
    private panel: Panel<VoiceLogPanelData>,
  ) {
    super();
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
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
