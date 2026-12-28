import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type {
  SubmitWordInput,
  SubmitWordOutput,
} from "@/modules/wordSnake/application/dtos/SubmitWordDto.ts";
import type { WordChecker } from "@/modules/wordSnake/application/interfaces/WordChecker.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import type { WordSnakeSettingsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeSettingsRepository.ts";
import type { WordSnakeStatsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeStatsRepository.ts";
import { WordSnakeGame } from "@/modules/wordSnake/domain/entities/WordSnakeGame.ts";
import { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class SubmitWordUseCase
  implements UseCase<SubmitWordInput, SubmitWordOutput>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeSettingsRepository)
    private settings: WordSnakeSettingsRepository,
    @inject(DiTypes.wordSnake.WordSnakeGameRepository)
    private games: WordSnakeGameRepository,
    @inject(DiTypes.wordSnake.WordSnakeStatsRepository)
    private stats: WordSnakeStatsRepository,
    @inject(DiTypes.wordSnake.WordChecker) private wordChecker: WordChecker,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: SubmitWordInput,
  ): Promise<ResultType<SubmitWordOutput, AppError>> {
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
    const game = storedGame.value ?? WordSnakeGame.default(guildId);
    if (!input.content.trim() || game.currentUserDiscordId === input.userId) {
      return okRes({ type: "rejected" });
    }

    const word = SnakeWord.create(input.content);
    if (word.isOk()) {
      const isUsed = await this.games.isWordUsed(guildId, word.value);
      if (isUsed.isErr()) return errRes(isUsed.error);
      if (isUsed.value) return okRes({ type: "duplicate" });
    }

    let isCorrect = false;
    if (word.isOk() && game.fits(word.value)) {
      const isValid = await this.wordChecker.isValid(word.value);
      if (isValid.isErr()) return okRes({ type: "unavailable" });
      isCorrect = isValid.value;
      if (isCorrect) game.addWord(input.userId, word.value);
    }
    if (!isCorrect && !game.currentWord) return okRes({ type: "invalidFirst" });

    const userId = await this.users.ensure(input.userId, this.dates.now());
    if (userId.isErr()) return errRes(userId.error);
    const { nextLetter } = game;
    const wrongLetter =
      word.isOk() && nextLetter && !game.fits(word.value)
        ? { word: word.value.value, expected: nextLetter }
        : null;
    const ended = isCorrect ? null : game.end();
    const saved = await this.games.save(game);
    if (saved.isErr()) return errRes(saved.error);
    const recorded = await (ended
      ? this.stats.recordIncorrect(guildId, userId.value)
      : this.stats.recordCorrect(guildId, userId.value));
    if (recorded.isErr()) return errRes(recorded.error);

    return okRes(
      ended
        ? { type: "incorrect", ...ended, wrongLetter }
        : { type: "correct" },
    );
  }
}
