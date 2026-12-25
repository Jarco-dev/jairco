import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateStickerFilterSettingsInput } from "@/modules/channels/application/dtos/StickerFilterSettingsDto.ts";
import type { StickerFilterSettingsRepository } from "@/modules/channels/application/interfaces/StickerFilterSettingsRepository.ts";
import { GetStickerFilterSettingsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterSettingsUseCase.ts";
import type { StickerFilterSettings } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateStickerFilterSettingsUseCase
  implements UseCase<UpdateStickerFilterSettingsInput, StickerFilterSettings>
{
  constructor(
    @inject(DiTypes.channels.StickerFilterSettingsRepository)
    private settings: StickerFilterSettingsRepository,
    @inject(GetStickerFilterSettingsUseCase)
    private getSettings: GetStickerFilterSettingsUseCase,
  ) {}

  async execute(
    input: UpdateStickerFilterSettingsInput,
  ): Promise<ResultType<StickerFilterSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
