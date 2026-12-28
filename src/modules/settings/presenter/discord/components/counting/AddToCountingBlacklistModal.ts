import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { AddToCountingBlacklistUseCase } from "@/modules/counting/application/usecases/AddToCountingBlacklistUseCase.ts";
import { COUNTING_BLACKLIST_RULES } from "@/modules/counting/domain/rules/CountingBlacklistRules.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
export class AddToCountingBlacklistModal extends ModalHandler {
  static readonly NAME = "addToCountingBlacklistModal";
  readonly name = AddToCountingBlacklistModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(AddToCountingBlacklistUseCase)
    private addToBlacklist: AddToCountingBlacklistUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(
        CustomId.encode(AddToCountingBlacklistModal.NAME, stateId).encoded,
      )
      .setTitle(t.get("messages.countingBlacklistSettings.add"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.countingBlacklistSettings.user"))
          .setUserSelectMenuComponent((select) =>
            select.setCustomId("user").setRequired(true),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.countingBlacklistSettings.reason"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("reason")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(COUNTING_BLACKLIST_RULES.MAX_REASON_LENGTH)
              .setRequired(false),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return AddToCountingBlacklistModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageCountingBlacklist;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const t = this.translator.forLocale(resolveLocale(i));
    const user = i.fields.getSelectedUsers("user", true).first();
    if (!user) return errRes(AppError.validation("No user selected"));
    if (user.bot) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "messages.countingBlacklistSettings.isBot",
      );
      return okRes(undefined);
    }

    const added = await this.addToBlacklist.execute({
      guildId: i.guildId,
      userId: user.id,
      givenByUserId: i.user.id,
      reason: i.fields.getTextInputValue("reason"),
    });
    if (added.isErr()) {
      if (added.error.code !== AppErrorCodes.Conflict)
        return errRes(added.error);
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.countingBlacklistSettings.alreadyAdded",
        {
          user: userMention(user.id),
        },
      );
      return okRes(undefined);
    }
    return this.panel.update(i, stateId, { index: 0 });
  }
}
