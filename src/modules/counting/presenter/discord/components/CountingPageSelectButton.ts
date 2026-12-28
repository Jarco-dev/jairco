import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CountingPageSelectModal } from "@/modules/counting/presenter/discord/components/CountingPageSelectModal.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CountingPageSelectButton extends PageSelectButton<CountingPanelData> {
  static readonly NAME = "countingPageSelect";
  readonly name = CountingPageSelectButton.NAME;
  protected readonly modalName = CountingPageSelectModal.NAME;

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
}
