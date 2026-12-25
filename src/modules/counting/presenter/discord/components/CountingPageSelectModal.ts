import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CountingPageSelectModal extends PageSelectModal<CountingPanelData> {
  static readonly NAME = "countingPageSelectModal";
  readonly name = CountingPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.counting.CountingPanel)
    protected readonly panel: Panel<CountingPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  protected getChanges(page: number): Partial<CountingPanelData> {
    return { page };
  }
}
