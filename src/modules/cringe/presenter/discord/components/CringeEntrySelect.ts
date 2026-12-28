import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CringeEntrySelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "cringeEntrySelect";
  readonly name = CringeEntrySelect.NAME;

  constructor(
    @inject(DiTypes.cringe.CringePanel) private panel: Panel<CringePanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    cringes: Cringe[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(CringeEntrySelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("messages.cringe.view"))
      .addOptions(
        cringes.map((cringe) => ({
          label: t.get("messages.cringe.entryTitle", { id: cringe.id }),
          description:
            cringe.message?.content.slice(0, 100) ||
            t.get("messages.cringe.noMessage"),
          value: cringe.id.toString(),
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return CringeEntrySelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      cringeId: Number(i.values[0]),
      confirming: null,
    });
  }
}
