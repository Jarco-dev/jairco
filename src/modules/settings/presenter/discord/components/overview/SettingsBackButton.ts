import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class SettingsBackButton extends ButtonHandler {
  static readonly NAME = "settingsBack";
  readonly name = SettingsBackButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(SettingsBackButton.NAME, stateId).encoded)
      .setLabel(t.get("shared.back"))
      .setEmoji("⬅️")
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return SettingsBackButton.build(t, stateId);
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
    const { page, index, selectedId, memberId, isDeleting } = state.value.data;
    if (isDeleting) return this.panel.update(i, stateId, { isDeleting: false });

    const isDetail = selectedId !== null || memberId !== null;
    return this.panel.update(i, stateId, {
      ...EMPTY_SELECTION,
      page: isDetail ? page : "overview",
      // Groups aren't paged, there the index belongs to the roles or users of one group
      index: isDetail && page === "counting" ? index : 0,
    });
  }
}
