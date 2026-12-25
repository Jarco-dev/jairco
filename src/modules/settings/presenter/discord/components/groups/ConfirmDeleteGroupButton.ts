import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { GroupEditor } from "@/modules/settings/presenter/discord/services/GroupEditor.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class ConfirmDeleteGroupButton extends ButtonHandler {
  static readonly NAME = "confirmDeleteGroup";
  readonly name = ConfirmDeleteGroupButton.NAME;

  constructor(@inject(GroupEditor) private editor: GroupEditor) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(ConfirmDeleteGroupButton.NAME, stateId).encoded,
      )
      .setLabel(t.get("messages.groupsSettings.delete"))
      .setStyle(ButtonStyle.Danger);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ConfirmDeleteGroupButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageGroups;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.editor.delete(i, stateId);
  }
}
