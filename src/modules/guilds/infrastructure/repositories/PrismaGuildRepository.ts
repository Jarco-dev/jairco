import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { Guild } from "@/modules/guilds/domain/entities/Guild.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { GuildMapper } from "@/modules/guilds/infrastructure/mappers/GuildMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaGuildRepository implements GuildRepository {
  private repo: PrismaRepository<"Guild">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Guild");
  }

  async save(guild: Guild): Promise<ResultType<Guild, AppError>> {
    const data = {
      discordId: guild.discordId,
      createdAt: guild.createdAt,
      updatedAt: guild.updatedAt,
    };

    try {
      const dbGuild = guild.id
        ? await this.repo.where({ id: guild.id.value }).updateFirst(data)
        : await this.repo.create(data);
      if (!dbGuild) throw new Error("Record to update not found");
      return okRes(GuildMapper.toDomain(dbGuild));
    } catch (error) {
      this.logger.error("Failed to save guild", { error, data });
      return errRes(AppError.internal("Failed to save guild"));
    }
  }

  async ensure(
    discordId: string,
    now: Date,
  ): Promise<ResultType<GuildId, AppError>> {
    try {
      const { id } = await this.repo.upsert({
        create: { discordId, createdAt: now, updatedAt: now },
        update: {},
        conflictOn: ["discordId"],
      });
      return okRes(GuildId.unsafe(id));
    } catch (error) {
      this.logger.error("Failed to ensure guild exists", { error, discordId });
      return errRes(AppError.internal("Failed to ensure guild exists"));
    }
  }

  async findById(id: GuildId): Promise<ResultType<Guild | null, AppError>> {
    try {
      const dbGuild = await this.repo.first({ id: id.value });
      return okRes(dbGuild ? GuildMapper.toDomain(dbGuild) : null);
    } catch (error) {
      this.logger.error("Failed to find guild by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to find guild by id"));
    }
  }

  async findByDiscordId(
    discordId: string,
  ): Promise<ResultType<Guild | null, AppError>> {
    try {
      const dbGuild = await this.repo.first({ discordId });
      return okRes(dbGuild ? GuildMapper.toDomain(dbGuild) : null);
    } catch (error) {
      this.logger.error("Failed to find guild by discordId", {
        error,
        discordId,
      });
      return errRes(AppError.internal("Failed to find guild by discordId"));
    }
  }

  async deleteById(id: GuildId): Promise<ResultType<void, AppError>> {
    try {
      const deleted = await this.repo.where({ id: id.value }).deleteFirst();
      if (!deleted) throw new Error("Record to delete not found");
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete guild by id", {
        error,
        id: id.value,
      });
      return errRes(AppError.internal("Failed to delete guild by id"));
    }
  }
}
