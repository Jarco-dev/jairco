import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { RemoveFromCountingBlacklistUseCase } from "@/modules/counting/application/usecases/RemoveFromCountingBlacklistUseCase.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
export class RemoveFromCountingBlacklistButton extends ButtonHandler {
  static readonly NAME = "removeFromCountingBlacklist";
  readonly name = RemoveFromCountingBlacklistButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(RemoveFromCountingBlacklistUseCase)
    private removeFromBlacklist: RemoveFromCountingBlacklistUseCase,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(RemoveFromCountingBlacklistButton.NAME, stateId)
          .encoded,
      )
      .setLabel(t.get("messages.countingBlacklistSettings.remove"))
      .setStyle(ButtonStyle.Danger);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return RemoveFromCountingBlacklistButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageCountingBlacklist;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const { selectedId } = state.value.data;
    if (selectedId !== null) {
      const removed = await this.removeFromBlacklist.execute({
        guildId: i.guildId,
        entryId: selectedId,
      });
      if (removed.isErr()) return errRes(removed.error);
    }
    return this.panel.update(i, stateId, EMPTY_SELECTION);
  }
}
