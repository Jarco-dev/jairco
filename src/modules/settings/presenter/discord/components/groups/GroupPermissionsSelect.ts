import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { ADMIN_PERMISSIONS } from "@/modules/groups/domain/rules/GroupPermissionRules.ts";
import { GroupEditor } from "@/modules/settings/presenter/discord/services/GroupEditor.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
  type AppPermissionString,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class GroupPermissionsSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "groupPermissionsSelect";
  readonly name = GroupPermissionsSelect.NAME;

  constructor(@inject(GroupEditor) private editor: GroupEditor) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    options: AppPermissionString[] = [],
    selected: AppPermissionString[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(
        CustomId.encode(GroupPermissionsSelect.NAME, stateId).encoded,
      )
      .setPlaceholder(t.get("messages.groupsSettings.selectPermissions"))
      .setMinValues(0)
      .setMaxValues(options.length)
      .addOptions(
        options.map((permission) => ({
          label: t.get(`permissions.${permission}`),
          value: permission,
          description: ADMIN_PERMISSIONS.includes(permission)
            ? t.get("messages.groupsSettings.adminOnlyOption")
            : undefined,
          default: selected.includes(permission),
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return GroupPermissionsSelect.build(t, stateId);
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
    const permissions = AppPermissionBitField.create(
      i.values as AppPermissionString[],
    );
    if (permissions.isErr()) return errRes(permissions.error);
    return this.editor.update(i, stateId, { permissions: permissions.value });
  }
}
