import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class CountingBlacklistSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "countingBlacklistSelect";
  readonly name = CountingBlacklistSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    entries: { entry: CountingBlacklistEntry; name: string }[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(
        CustomId.encode(CountingBlacklistSelect.NAME, stateId).encoded,
      )
      .setPlaceholder(t.get("messages.countingBlacklistSettings.view"))
      .addOptions(
        entries.map(({ entry, name }) => ({
          label: name.slice(0, 100),
          description: (
            entry.reason ?? t.get("messages.countingBlacklistSettings.noReason")
          ).slice(0, 100),
          value: entry.id.toString(),
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return CountingBlacklistSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageCountingBlacklist;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, { selectedId: Number(i.values[0]) });
  }
}
