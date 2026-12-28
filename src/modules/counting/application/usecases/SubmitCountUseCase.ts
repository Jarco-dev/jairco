import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  SubmitCountInput,
  SubmitCountOutput,
} from "@/modules/counting/application/dtos/SubmitCountDto.ts";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import type { CountingSettingsRepository } from "@/modules/counting/application/interfaces/CountingSettingsRepository.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import { CountingGame } from "@/modules/counting/domain/entities/CountingGame.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class SubmitCountUseCase
  implements UseCase<SubmitCountInput, SubmitCountOutput>
{
  constructor(
    @inject(DiTypes.counting.CountingSettingsRepository)
    private settings: CountingSettingsRepository,
    @inject(DiTypes.counting.CountingGameRepository)
    private games: CountingGameRepository,
    @inject(DiTypes.counting.CountingBlacklistRepository)
    private blacklist: CountingBlacklistRepository,
    @inject(DiTypes.counting.CountingStatsRepository)
    private stats: CountingStatsRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: SubmitCountInput,
  ): Promise<ResultType<SubmitCountOutput, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (
      !settings.value?.enabled ||
      settings.value.channelId !== input.channelId
    ) {
      return okRes({ type: "ignored" });
    }

    const { guildId } = settings.value;
    const storedGame = await this.games.findByGuildDiscordId(input.guildId);
    if (storedGame.isErr()) return errRes(storedGame.error);
    const game = storedGame.value ?? CountingGame.default(guildId);

    const number = parseInt(input.content);
    if (Number.isNaN(number) || game.currentUserDiscordId === input.userId) {
      return okRes({ type: "rejected" });
    }

    const isBlacklisted = await this.blacklist.exists(
      input.guildId,
      input.userId,
    );
    if (isBlacklisted.isErr()) return errRes(isBlacklisted.error);
    if (isBlacklisted.value) return okRes({ type: "rejected" });

    const userId = await this.users.ensure(input.userId, this.dates.now());
    if (userId.isErr()) return errRes(userId.error);
    const outcome = game.submit(input.userId, number);
    const saved = await this.games.save(game);
    if (saved.isErr()) return errRes(saved.error);
    const recorded = await (outcome.type === "correct"
      ? this.stats.recordCorrect(guildId, userId.value, outcome.count)
      : this.stats.recordIncorrect(guildId, userId.value));
    if (recorded.isErr()) return errRes(recorded.error);

    return okRes(outcome);
  }
}
