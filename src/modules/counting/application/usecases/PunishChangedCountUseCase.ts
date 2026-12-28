import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  PunishChangedCountInput,
  PunishChangedCountOutput,
} from "@/modules/counting/application/dtos/PunishChangedCountDto.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import type { CountingSettingsRepository } from "@/modules/counting/application/interfaces/CountingSettingsRepository.ts";
import { AddToCountingBlacklistUseCase } from "@/modules/counting/application/usecases/AddToCountingBlacklistUseCase.ts";
import {
  type AppError,
  AppErrorCodes,
} from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class PunishChangedCountUseCase
  implements UseCase<PunishChangedCountInput, PunishChangedCountOutput>
{
  constructor(
    @inject(DiTypes.counting.CountingSettingsRepository)
    private settings: CountingSettingsRepository,
    @inject(DiTypes.counting.CountingGameRepository)
    private games: CountingGameRepository,
    @inject(AddToCountingBlacklistUseCase)
    private addToBlacklist: AddToCountingBlacklistUseCase,
  ) {}

  async execute(
    input: PunishChangedCountInput,
  ): Promise<ResultType<PunishChangedCountOutput, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (
      !settings.value?.enabled ||
      settings.value.channelId !== input.channelId
    )
      return okRes(null);

    const added = await this.addToBlacklist.execute({
      guildId: input.guildId,
      userId: input.userId,
      givenByUserId: input.botUserId,
      reason: input.reason,
    });
    if (added.isErr() && added.error.code !== AppErrorCodes.Conflict)
      return errRes(added.error);

    const game = await this.games.findByGuildDiscordId(input.guildId);
    if (game.isErr()) return errRes(game.error);
    return okRes({ currentCount: game.value?.currentCount ?? 0 });
  }
}
