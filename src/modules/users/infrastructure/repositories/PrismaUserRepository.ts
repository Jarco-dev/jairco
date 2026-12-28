import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { User } from "@/modules/users/domain/entities/User.ts";
import { UserId } from "@/modules/users/domain/values/UserId.ts";
import { UserMapper } from "@/modules/users/infrastructure/mappers/UserMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaUserRepository implements UserRepository {
  private repo: PrismaRepository<"User">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("User");
  }

  async save(user: User): Promise<ResultType<User, AppError>> {
    const data = {
      discordId: user.discordId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    try {
      const dbUser = user.id
        ? await this.repo.where({ id: user.id.value }).updateFirst(data)
        : await this.repo.create(data);
      if (!dbUser) throw new Error("Record to update not found");
      return okRes(UserMapper.toDomain(dbUser));
    } catch (error) {
      this.logger.error("Failed to save user", { error, data });
      return errRes(AppError.internal("Failed to save user"));
    }
  }

  async ensure(
    discordId: string,
    now: Date,
  ): Promise<ResultType<UserId, AppError>> {
    try {
      const { id } = await this.repo.upsert({
        create: { discordId, createdAt: now, updatedAt: now },
        update: {},
        conflictOn: ["discordId"],
      });
      return okRes(UserId.unsafe(id));
    } catch (error) {
      this.logger.error("Failed to ensure user exists", { error, discordId });
      return errRes(AppError.internal("Failed to ensure user exists"));
    }
  }

  async ensureAll(
    discordIds: string[],
    now: Date,
  ): Promise<ResultType<UserId[], AppError>> {
    try {
      await this.repo.createAndCount(
        discordIds.map((discordId) => ({
          discordId,
          createdAt: now,
          updatedAt: now,
        })),
        { onConflict: "skip" },
      );
      const users = await this.repo
        .where((user) => user.discordId.in(discordIds))
        .select("id")
        .all();
      return okRes(users.map((user) => UserId.unsafe(user.id)));
    } catch (error) {
      this.logger.error("Failed to ensure users exist", { error, discordIds });
      return errRes(AppError.internal("Failed to ensure users exist"));
    }
  }

  async findAllByIds(ids: UserId[]): Promise<ResultType<User[], AppError>> {
    try {
      const users = await this.repo
        .where((user) => user.id.in(ids.map((id) => id.value)))
        .orderBy((user) => user.id.asc())
        .all();
      return okRes(users.map(UserMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find users by ids", {
        error,
        ids: ids.map((id) => id.value),
      });
      return errRes(AppError.internal("Failed to find users by ids"));
    }
  }

  async findById(id: UserId): Promise<ResultType<User | null, AppError>> {
    try {
      const dbUser = await this.repo.first({ id: id.value });
      return okRes(dbUser ? UserMapper.toDomain(dbUser) : null);
    } catch (error) {
      this.logger.error("Failed to find user by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to find user by id"));
    }
  }

  async findByDiscordId(
    discordId: string,
  ): Promise<ResultType<User | null, AppError>> {
    try {
      const dbUser = await this.repo.first({ discordId });
      return okRes(dbUser ? UserMapper.toDomain(dbUser) : null);
    } catch (error) {
      this.logger.error("Failed to find user by discordId", {
        error,
        discordId,
      });
      return errRes(AppError.internal("Failed to find user by discordId"));
    }
  }

  async deleteById(id: UserId): Promise<ResultType<void, AppError>> {
    try {
      const deleted = await this.repo.where({ id: id.value }).deleteFirst();
      if (!deleted) throw new Error("Record to delete not found");
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete user by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to delete user by id"));
    }
  }
}
