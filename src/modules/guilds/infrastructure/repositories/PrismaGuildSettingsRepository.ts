import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildSettingsRepository } from "@/modules/guilds/application/interfaces/GuildSettingsRepository.ts";
import type { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import { GuildSettingsMapper } from "@/modules/guilds/infrastructure/mappers/GuildSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaGuildSettingsRepository implements GuildSettingsRepository {
  private repo: PrismaRepository<"GuildSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("GuildSettings");
  }

  async save(
    settings: GuildSettings,
  ): Promise<ResultType<GuildSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { locale: settings.locale };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(GuildSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save guild settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save guild settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<GuildSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? GuildSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find guild settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find guild settings"));
    }
  }
}
