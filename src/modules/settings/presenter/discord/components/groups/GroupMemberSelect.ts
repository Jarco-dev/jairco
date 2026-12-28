import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
export class GroupMemberSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "groupMemberSelect";
  readonly name = GroupMemberSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return new UserSelectMenuBuilder()
      .setCustomId(CustomId.encode(GroupMemberSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("messages.groupsSettings.check"));
  }

  getBuilder(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return GroupMemberSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageGroups;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      ...EMPTY_SELECTION,
      memberId: i.values[0] ?? null,
    });
  }
}
