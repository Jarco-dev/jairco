import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CringePeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringePeriodButton.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CringeYearPeriodButton extends CringePeriodButton {
  static readonly NAME = "cringeYearPeriod";
  readonly name = CringeYearPeriodButton.NAME;
  readonly period = "year";

  constructor(
    @inject(DiTypes.cringe.CringePanel)
    protected readonly panel: Panel<CringePanelData>,
  ) {
    super();
  }
}
