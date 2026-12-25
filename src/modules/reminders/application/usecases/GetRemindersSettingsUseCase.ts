import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { GetRemindersSettingsInput } from "@/modules/reminders/application/dtos/RemindersSettingsDto.ts";
import type { RemindersSettingsRepository } from "@/modules/reminders/application/interfaces/RemindersSettingsRepository.ts";
import { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetRemindersSettingsUseCase
  implements UseCase<GetRemindersSettingsInput, RemindersSettings>
{
  constructor(
    @inject(DiTypes.reminders.RemindersSettingsRepository)
    private settings: RemindersSettingsRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetRemindersSettingsInput,
  ): Promise<ResultType<RemindersSettings, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (settings.value) return okRes(settings.value);

    const guildId = await this.guilds.ensure(input.guildId, this.dates.now());
    if (guildId.isErr()) return errRes(guildId.error);
    return okRes(RemindersSettings.default(guildId.value));
  }
}
