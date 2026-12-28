import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateGroupInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import { DeleteGroupUseCase } from "@/modules/groups/application/usecases/DeleteGroupUseCase.ts";
import { UpdateGroupUseCase } from "@/modules/groups/application/usecases/UpdateGroupUseCase.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError, AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

/** Changes the group that is open in the panel, with the access of the person using it. */
@injectable()
export class GroupEditor {
  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(UpdateGroupUseCase) private updateGroup: UpdateGroupUseCase,
    @inject(DeleteGroupUseCase) private deleteGroup: DeleteGroupUseCase,
  ) {}

  async update(
    i: ComponentInteraction,
    stateId: string | undefined,
    changes: UpdateGroupInput["changes"],
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const actor = await this.permissions.getGroupActor(i);
    if (actor.isErr()) return errRes(actor.error);

    const updated = await this.updateGroup.execute({
      guildId: i.guildId,
      groupId: state.value.data.selectedId ?? 0,
      actor: actor.value,
      changes,
    });
    if (updated.isErr()) return this.replyError(i, updated.error);
    return this.panel.update(i, stateId);
  }

  async delete(
    i: ComponentInteraction,
    stateId: string | undefined,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const actor = await this.permissions.getGroupActor(i);
    if (actor.isErr()) return errRes(actor.error);

    const deleted = await this.deleteGroup.execute({
      guildId: i.guildId,
      groupId: state.value.data.selectedId ?? 0,
      actor: actor.value,
    });
    if (deleted.isErr()) return this.replyError(i, deleted.error);
    return this.panel.update(i, stateId, EMPTY_SELECTION);
  }

  private async replyError(
    i: ComponentInteraction,
    error: AppError,
  ): Promise<ResultType<void, AppError>> {
    if (
      error.code !== AppErrorCodes.Unauthorized &&
      error.code !== AppErrorCodes.ValidationFailed
    )
      return errRes(error);

    const t = this.translator.forLocale(resolveLocale(i));
    await replyStatus(
      i,
      t,
      StatusMessageType.Error,
      error.code === AppErrorCodes.Unauthorized
        ? "messages.groupsSettings.tooPowerful"
        : "messages.groupsSettings.tooMuchAccess",
    );
    return okRes(undefined);
  }
}
