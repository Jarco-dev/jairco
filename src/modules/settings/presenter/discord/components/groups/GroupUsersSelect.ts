import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GroupEditor } from "@/modules/settings/presenter/discord/services/GroupEditor.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class GroupUsersSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "groupUsersSelect";
  readonly name = GroupUsersSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(GroupEditor) private editor: GroupEditor,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    ids: string[] = [],
  ): UserSelectMenuBuilder {
    const select = new UserSelectMenuBuilder()
      .setCustomId(CustomId.encode(GroupUsersSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("messages.groupsSettings.selectUsers"))
      .setMinValues(0)
      .setMaxValues(25);
    return ids.length > 0 ? select.setDefaultUsers(ids) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): UserSelectMenuBuilder {
    return GroupUsersSelect.build(t, stateId);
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
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const { shownIds } = state.value.data;
    return this.editor.update(i, stateId, {
      addUserIds: i.values.filter((id) => !shownIds.includes(id)),
      removeUserIds: shownIds.filter((id) => !i.values.includes(id)),
    });
  }
}
