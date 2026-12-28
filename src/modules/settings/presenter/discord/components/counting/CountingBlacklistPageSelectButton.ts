import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CountingBlacklistPageSelectModal } from "@/modules/settings/presenter/discord/components/counting/CountingBlacklistPageSelectModal.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CountingBlacklistPageSelectButton extends PageSelectButton<SettingsPanelData> {
  static readonly NAME = "countingBlacklistPageSelect";
  readonly name = CountingBlacklistPageSelectButton.NAME;
  protected readonly modalName = CountingBlacklistPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    protected readonly panel: Panel<SettingsPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageCountingBlacklist;
  }
}
