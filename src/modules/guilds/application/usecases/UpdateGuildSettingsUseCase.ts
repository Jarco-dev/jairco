import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateGuildSettingsInput } from "@/modules/guilds/application/dtos/GuildSettingsDto.ts";
import type { GuildSettingsRepository } from "@/modules/guilds/application/interfaces/GuildSettingsRepository.ts";
import { GetGuildSettingsUseCase } from "@/modules/guilds/application/usecases/GetGuildSettingsUseCase.ts";
import type { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateGuildSettingsUseCase
  implements UseCase<UpdateGuildSettingsInput, GuildSettings>
{
  constructor(
    @inject(DiTypes.guild.GuildSettingsRepository)
    private settings: GuildSettingsRepository,
    @inject(GetGuildSettingsUseCase)
    private getSettings: GetGuildSettingsUseCase,
  ) {}

  async execute(
    input: UpdateGuildSettingsInput,
  ): Promise<ResultType<GuildSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
