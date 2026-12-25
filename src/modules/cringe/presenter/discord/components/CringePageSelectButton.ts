import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CringePageSelectModal } from "@/modules/cringe/presenter/discord/components/CringePageSelectModal.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CringePageSelectButton extends PageSelectButton<CringePanelData> {
  static readonly NAME = "cringePageSelect";
  readonly name = CringePageSelectButton.NAME;
  protected readonly modalName = CringePageSelectModal.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel)
    protected readonly panel: Panel<CringePanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }
}
