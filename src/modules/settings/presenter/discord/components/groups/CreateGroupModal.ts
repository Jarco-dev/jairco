import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CreateGroupUseCase } from "@/modules/groups/application/usecases/CreateGroupUseCase.ts";
import {
  GROUP_NAME_RULES,
  MAX_GROUPS_PER_GUILD,
} from "@/modules/groups/domain/rules/GroupNameRules.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError, AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class CreateGroupModal extends ModalHandler {
  static readonly NAME = "createGroupModal";
  readonly name = CreateGroupModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(CreateGroupUseCase) private createGroup: CreateGroupUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(CreateGroupModal.NAME, stateId).encoded)
      .setTitle(t.get("messages.groupsSettings.create"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.groupsSettings.name"))
          .setDescription(t.get("messages.groupsSettings.nameDescription"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("name")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(GROUP_NAME_RULES.MAX_LENGTH)
              .setRequired(true)
              .setMinLength(GROUP_NAME_RULES.MIN_LENGTH),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return CreateGroupModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageGroups;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const group = await this.createGroup.execute({
      guildId: i.guildId,
      name: i.fields.getTextInputValue("name"),
    });
    if (group.isErr()) {
      const { code, details } = group.error;
      if (
        code !== AppErrorCodes.ValidationFailed &&
        code !== AppErrorCodes.Conflict
      )
        return errRes(group.error);

      const t = this.translator.forLocale(resolveLocale(i));
      const key =
        code === AppErrorCodes.ValidationFailed
          ? "invalidName"
          : details?.max
            ? "limitReached"
            : "nameTaken";
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        `messages.groupsSettings.${key}`,
        { max: MAX_GROUPS_PER_GUILD },
      );
      return okRes(undefined);
    }
    return this.panel.update(i, stateId, {
      ...EMPTY_SELECTION,
      selectedId: group.value.id?.value ?? null,
    });
  }
}
