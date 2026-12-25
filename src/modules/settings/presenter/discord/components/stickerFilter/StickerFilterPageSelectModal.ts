import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class StickerFilterPageSelectModal extends PageSelectModal<SettingsPanelData> {
  static readonly NAME = "stickerFilterPageSelectModal";
  readonly name = StickerFilterPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    protected readonly panel: Panel<SettingsPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageStickerFilter;
  }

  protected getChanges(page: number): Partial<SettingsPanelData> {
    return { index: page };
  }
}
