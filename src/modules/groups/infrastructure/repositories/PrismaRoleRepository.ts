import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { RoleRepository } from "@/modules/groups/application/interfaces/RoleRepository.ts";
import type { Role } from "@/modules/groups/domain/entities/Role.ts";
import { RoleId } from "@/modules/groups/domain/values/RoleId.ts";
import { RoleMapper } from "@/modules/groups/infrastructure/mappers/RoleMapper.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaRoleRepository implements RoleRepository {
  private repo: PrismaRepository<"Role">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Role");
  }

  async save(role: Role): Promise<ResultType<Role, AppError>> {
    const data = {
      guildId: role.guildId.value,
      discordId: role.discordId,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };

    try {
      const dbRole = role.id
        ? await this.repo.where({ id: role.id.value }).updateFirst(data)
        : await this.repo.create(data);
      if (!dbRole) throw new Error("Record to update not found");
      return okRes(RoleMapper.toDomain(dbRole));
    } catch (error) {
      this.logger.error("Failed to save role", { error, data });
      return errRes(AppError.internal("Failed to save role"));
    }
  }

  async ensureAll(
    guildId: GuildId,
    discordIds: string[],
    now: Date,
  ): Promise<ResultType<RoleId[], AppError>> {
    try {
      await this.repo.createAndCount(
        discordIds.map((discordId) => ({
          guildId: guildId.value,
          discordId,
          createdAt: now,
          updatedAt: now,
        })),
        { onConflict: "skip" },
      );
      const roles = await this.repo
        .where({ guildId: guildId.value })
        .where((role) => role.discordId.in(discordIds))
        .select("id")
        .all();
      return okRes(roles.map((role) => RoleId.unsafe(role.id)));
    } catch (error) {
      this.logger.error("Failed to ensure roles exist", { error, discordIds });
      return errRes(AppError.internal("Failed to ensure roles exist"));
    }
  }

  async findAllByIds(ids: RoleId[]): Promise<ResultType<Role[], AppError>> {
    try {
      const roles = await this.repo
        .where((role) => role.id.in(ids.map((id) => id.value)))
        .orderBy((role) => role.id.asc())
        .all();
      return okRes(roles.map(RoleMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find roles by ids", {
        error,
        ids: ids.map((id) => id.value),
      });
      return errRes(AppError.internal("Failed to find roles by ids"));
    }
  }

  async findById(id: RoleId): Promise<ResultType<Role | null, AppError>> {
    try {
      const dbRole = await this.repo.first({ id: id.value });
      return okRes(dbRole ? RoleMapper.toDomain(dbRole) : null);
    } catch (error) {
      this.logger.error("Failed to find role by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to find role by id"));
    }
  }

  async deleteById(id: RoleId): Promise<ResultType<void, AppError>> {
    try {
      const deleted = await this.repo.where({ id: id.value }).deleteFirst();
      if (!deleted) throw new Error("Record to delete not found");
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete role by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to delete role by id"));
    }
  }
}
