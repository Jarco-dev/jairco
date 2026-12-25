import type { User } from "@/modules/users/domain/entities/User.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface UserRepository {
  save(user: User): Promise<ResultType<User, AppError>>;
  /** Returns the id of the user, creates it when it isn't stored yet. */
  ensure(discordId: string, now: Date): Promise<ResultType<UserId, AppError>>;
  /** Returns the ids of all users, creates the ones that aren't stored yet. */
  ensureAll(
    discordIds: string[],
    now: Date,
  ): Promise<ResultType<UserId[], AppError>>;
  findAllByIds(ids: UserId[]): Promise<ResultType<User[], AppError>>;
  findById(id: UserId): Promise<ResultType<User | null, AppError>>;
  findByDiscordId(
    discordId: string,
  ): Promise<ResultType<User | null, AppError>>;
  deleteById(id: UserId): Promise<ResultType<void, AppError>>;
}
