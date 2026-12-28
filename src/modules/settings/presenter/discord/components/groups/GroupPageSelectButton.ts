import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GroupPageSelectModal } from "@/modules/settings/presenter/discord/components/groups/GroupPageSelectModal.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class GroupPageSelectButton extends PageSelectButton<SettingsPanelData> {
  static readonly NAME = "groupPageSelect";
  readonly name = GroupPageSelectButton.NAME;
  protected readonly modalName = GroupPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    protected readonly panel: Panel<SettingsPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageGroups;
  }
}
