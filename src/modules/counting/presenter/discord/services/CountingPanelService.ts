import type { ChatInputCommandInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCountingLeaderboardUseCase } from "@/modules/counting/application/usecases/GetCountingLeaderboardUseCase.ts";
import { GetCountingStatisticsUseCase } from "@/modules/counting/application/usecases/GetCountingStatisticsUseCase.ts";
import { GetCountingUserStatsUseCase } from "@/modules/counting/application/usecases/GetCountingUserStatsUseCase.ts";
import {
  type CountingPanelContent,
  CountingPanelMessage,
} from "@/modules/counting/presenter/discord/messages/CountingPanelMessage.ts";
import {
  type CountingPanelData,
  CountingPanelState,
} from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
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
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";

@injectable()
export class CountingPanelService extends BasePanel<CountingPanelData> {
  protected readonly definition = CountingPanelState;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(GetCountingStatisticsUseCase)
    private getStatistics: GetCountingStatisticsUseCase,
    @inject(GetCountingUserStatsUseCase)
    private getUserStats: GetCountingUserStatsUseCase,
    @inject(GetCountingLeaderboardUseCase)
    private getLeaderboard: GetCountingLeaderboardUseCase,
  ) {
    super(states, translator);
  }

  protected async render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<CountingPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const content = await this.getContent(i.guildId, state.data);
    if (content.isErr()) return errRes(content.error);
    return okRes(new CountingPanelMessage(t, state, content.value).build());
  }

  private async getContent(
    guildId: string,
    data: CountingPanelData,
  ): Promise<ResultType<CountingPanelContent, AppError>> {
    if (data.view === "user" && data.userId) {
      const stats = await this.getUserStats.execute({
        guildId,
        userId: data.userId,
      });
      if (stats.isErr()) return errRes(stats.error);
      return okRes({ type: "user", userId: data.userId, stats: stats.value });
    }
    if (data.view === "statistics" || data.view === "user") {
      const statistics = await this.getStatistics.execute({ guildId });
      if (statistics.isErr()) return errRes(statistics.error);
      return okRes({ type: "statistics", statistics: statistics.value });
    }
    const entries = await this.getLeaderboard.execute({
      guildId,
      type: data.view,
      page: data.page,
    });
    if (entries.isErr()) return errRes(entries.error);
    return okRes({
      type: "leaderboard",
      leaderboard: data.view,
      entries: entries.value,
    });
  }
}
