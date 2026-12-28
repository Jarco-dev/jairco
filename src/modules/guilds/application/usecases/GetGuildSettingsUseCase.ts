import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetGuildSettingsInput } from "@/modules/guilds/application/dtos/GuildSettingsDto.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { GuildSettingsRepository } from "@/modules/guilds/application/interfaces/GuildSettingsRepository.ts";
import { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetGuildSettingsUseCase
  implements UseCase<GetGuildSettingsInput, GuildSettings>
{
  constructor(
    @inject(DiTypes.guild.GuildSettingsRepository)
    private settings: GuildSettingsRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetGuildSettingsInput,
  ): Promise<ResultType<GuildSettings, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (settings.value) return okRes(settings.value);

    const guildId = await this.guilds.ensure(input.guildId, this.dates.now());
    if (guildId.isErr()) return errRes(guildId.error);
    return okRes(GuildSettings.default(guildId.value));
  }
}
