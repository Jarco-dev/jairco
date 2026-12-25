import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CountingUserSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "countingUserSelect";
  readonly name = CountingUserSelect.NAME;

  constructor(
    @inject(DiTypes.counting.CountingPanel)
    private panel: Panel<CountingPanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    userId?: string | null,
  ): UserSelectMenuBuilder {
    const select = new UserSelectMenuBuilder()
      .setCustomId(CustomId.encode(CountingUserSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("shared.selectUser"));
    return userId ? select.setDefaultUsers(userId) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return CountingUserSelect.build(t, stateId);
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
      page: 0,
    });
  }
}
