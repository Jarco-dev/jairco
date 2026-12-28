import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { GetWelcomeSettingsInput } from "@/modules/welcome/application/dtos/WelcomeSettingsDto.ts";
import type { WelcomeSettingsRepository } from "@/modules/welcome/application/interfaces/WelcomeSettingsRepository.ts";
import { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetWelcomeSettingsUseCase
  implements UseCase<GetWelcomeSettingsInput, WelcomeSettings>
{
  constructor(
    @inject(DiTypes.welcome.WelcomeSettingsRepository)
    private settings: WelcomeSettingsRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetWelcomeSettingsInput,
  ): Promise<ResultType<WelcomeSettings, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (settings.value) return okRes(settings.value);

    const guildId = await this.guilds.ensure(input.guildId, this.dates.now());
    if (guildId.isErr()) return errRes(guildId.error);
    return okRes(WelcomeSettings.default(guildId.value));
  }
}
