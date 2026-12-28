import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateWordSnakeSettingsInput } from "@/modules/wordSnake/application/dtos/WordSnakeSettingsDto.ts";
import type { WordSnakeSettingsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeSettingsRepository.ts";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import type { WordSnakeSettings } from "@/modules/wordSnake/domain/entities/WordSnakeSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateWordSnakeSettingsUseCase
  implements UseCase<UpdateWordSnakeSettingsInput, WordSnakeSettings>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeSettingsRepository)
    private settings: WordSnakeSettingsRepository,
    @inject(GetWordSnakeSettingsUseCase)
    private getSettings: GetWordSnakeSettingsUseCase,
  ) {}

  async execute(
    input: UpdateWordSnakeSettingsInput,
  ): Promise<ResultType<WordSnakeSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
