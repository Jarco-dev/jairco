import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CringePageSelectModal extends PageSelectModal<CringePanelData> {
  static readonly NAME = "cringePageSelectModal";
  readonly name = CringePageSelectModal.NAME;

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

  protected getChanges(page: number): Partial<CringePanelData> {
    return { page };
  }
}
