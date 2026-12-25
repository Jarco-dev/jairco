import type { ChatInputCommandInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetWordSnakeLeaderboardUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeLeaderboardUseCase.ts";
import { GetWordSnakeStatisticsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeStatisticsUseCase.ts";
import { GetWordSnakeUserStatsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeUserStatsUseCase.ts";
import {
  type WordSnakePanelContent,
  WordSnakePanelMessage,
} from "@/modules/wordSnake/presenter/discord/messages/WordSnakePanelMessage.ts";
import {
  type WordSnakePanelData,
  WordSnakePanelState,
} from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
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
export class WordSnakePanelService extends BasePanel<WordSnakePanelData> {
  protected readonly definition = WordSnakePanelState;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(GetWordSnakeStatisticsUseCase)
    private getStatistics: GetWordSnakeStatisticsUseCase,
    @inject(GetWordSnakeUserStatsUseCase)
    private getUserStats: GetWordSnakeUserStatsUseCase,
    @inject(GetWordSnakeLeaderboardUseCase)
    private getLeaderboard: GetWordSnakeLeaderboardUseCase,
  ) {
    super(states, translator);
  }

  protected async render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<WordSnakePanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const content = await this.getContent(i.guildId, state.data);
    if (content.isErr()) return errRes(content.error);
    return okRes(new WordSnakePanelMessage(t, state, content.value).build());
  }

  private async getContent(
    guildId: string,
    data: WordSnakePanelData,
  ): Promise<ResultType<WordSnakePanelContent, AppError>> {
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
