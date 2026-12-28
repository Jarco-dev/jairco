import type { ChatInputCommandInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCringeLeaderboardUseCase } from "@/modules/cringe/application/usecases/GetCringeLeaderboardUseCase.ts";
import { GetCringeStatisticsUseCase } from "@/modules/cringe/application/usecases/GetCringeStatisticsUseCase.ts";
import { GetCringeUseCase } from "@/modules/cringe/application/usecases/GetCringeUseCase.ts";
import { GetUserCringesUseCase } from "@/modules/cringe/application/usecases/GetUserCringesUseCase.ts";
import {
  type CringePanelContent,
  CringePanelMessage,
} from "@/modules/cringe/presenter/discord/messages/CringePanelMessage.ts";
import {
  type CringePanelData,
  CringePanelState,
} from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

@injectable()
export class CringePanelService extends BasePanel<CringePanelData> {
  protected readonly definition = CringePanelState;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(GetCringeStatisticsUseCase)
    private getStatistics: GetCringeStatisticsUseCase,
    @inject(GetCringeLeaderboardUseCase)
    private getLeaderboard: GetCringeLeaderboardUseCase,
    @inject(GetUserCringesUseCase)
    private getUserCringes: GetUserCringesUseCase,
    @inject(GetCringeUseCase) private getCringe: GetCringeUseCase,
  ) {
    super(states, translator);
  }

  protected async render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<CringePanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const content = await this.getContent(i.guildId, state.data);
    if (content.isErr()) return errRes(content.error);
    const canManage = await this.permissions.check(
      i,
      AppPermissionBitField.Flags.ManageCringe,
    );
    if (canManage.isErr()) return errRes(canManage.error);
    return okRes(
      new CringePanelMessage(
        t,
        state,
        content.value,
        i.guildId,
        canManage.value,
      ).build(),
    );
  }

  private async getContent(
    guildId: string,
    data: CringePanelData,
  ): Promise<ResultType<CringePanelContent, AppError>> {
    if (data.view === "user" && data.userId) {
      if (data.cringeId !== null) {
        const cringe = await this.getCringe.execute({
          guildId,
          cringeId: data.cringeId,
        });
        if (cringe.isErr()) return errRes(cringe.error);
        if (!cringe.value)
          return errRes(AppError.notFound("Cringe no longer exists"));
        return okRes({ type: "cringe", cringe: cringe.value });
      }
      const { userId, direction, page } = data;
      const cringes = await this.getUserCringes.execute({
        guildId,
        userId,
        direction,
        page,
      });
      if (cringes.isErr()) return errRes(cringes.error);
      return okRes({ type: "user", userId, cringes: cringes.value });
    }
    if (data.view === "statistics" || data.view === "user") {
      const statistics = await this.getStatistics.execute({ guildId });
      if (statistics.isErr()) return errRes(statistics.error);
      return okRes({ type: "statistics", statistics: statistics.value });
    }
    const entries = await this.getLeaderboard.execute({
      guildId,
      direction: data.view,
      period: data.period,
      page: data.page,
    });
    if (entries.isErr()) return errRes(entries.error);
    return okRes({
      type: "leaderboard",
      direction: data.view,
      entries: entries.value,
    });
  }
}
