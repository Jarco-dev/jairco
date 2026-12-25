import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CringeUserSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "cringeUserSelect";
  readonly name = CringeUserSelect.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel) private panel: Panel<CringePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    userId?: string | null,
  ): UserSelectMenuBuilder {
    const select = new UserSelectMenuBuilder()
      .setCustomId(CustomId.encode(CringeUserSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectUser"));
    return userId ? select.setDefaultUsers(userId) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return CringeUserSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      view: "user",
      userId: i.values[0] ?? null,
      direction: "received",
      page: 0,
      cringeId: null,
      confirming: null,
    });
  }
}
