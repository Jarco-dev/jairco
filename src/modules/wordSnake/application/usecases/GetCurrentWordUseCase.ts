import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetCurrentWordInput,
  GetCurrentWordOutput,
} from "@/modules/wordSnake/application/dtos/GetCurrentWordDto.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import type { WordSnakeSettingsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeSettingsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCurrentWordUseCase
  implements UseCase<GetCurrentWordInput, GetCurrentWordOutput>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeSettingsRepository)
    private settings: WordSnakeSettingsRepository,
    @inject(DiTypes.wordSnake.WordSnakeGameRepository)
    private games: WordSnakeGameRepository,
  ) {}

  async execute(
    input: GetCurrentWordInput,
  ): Promise<ResultType<GetCurrentWordOutput, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (
      !settings.value?.enabled ||
      settings.value.channelId !== input.channelId
    )
      return okRes(null);

    const game = await this.games.findByGuildDiscordId(input.guildId);
    if (game.isErr()) return errRes(game.error);
    if (!game.value?.currentWord || !game.value.nextLetter) return okRes(null);
    return okRes({
      word: game.value.currentWord,
      nextLetter: game.value.nextLetter,
    });
  }
}
