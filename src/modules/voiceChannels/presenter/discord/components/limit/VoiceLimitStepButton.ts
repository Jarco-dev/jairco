import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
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
export abstract class VoiceLimitStepButton extends ButtonHandler {
  abstract readonly step: 1 | -1;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceLimitPanel)
    private panel: Panel<VoiceLimitPanelData>,
  ) {
    super();
  }

  protected static buildStep(
    name: string,
    step: 1 | -1,
    stateId?: string,
    userLimit = 0,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setLabel(step > 0 ? "+1" : "−1")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(getNextLimit(userLimit, step) === userLimit);
  }

  getBuilder(_t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return VoiceLimitStepButton.buildStep(this.name, this.step, stateId);
  }

  getUseState(): boolean {
    return true;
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
      userLimit: getNextLimit(state.value.data.userLimit, this.step),
    });
  }
}

function getNextLimit(userLimit: number, step: number): number {
  const { MAX_USER_LIMIT } = VOICE_CHANNEL_RULES;
  return Math.min(MAX_USER_LIMIT, Math.max(0, userLimit + step));
}
