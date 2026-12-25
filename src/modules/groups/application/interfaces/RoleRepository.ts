import type { Role } from "@/modules/groups/domain/entities/Role.ts";
import type { RoleId } from "@/modules/groups/domain/values/RoleId.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface RoleRepository {
  save(role: Role): Promise<ResultType<Role, AppError>>;
  /** Returns the ids of all roles, creates the ones that aren't stored yet. */
  ensureAll(
    guildId: GuildId,
    discordIds: string[],
    now: Date,
  ): Promise<ResultType<RoleId[], AppError>>;
  findAllByIds(ids: RoleId[]): Promise<ResultType<Role[], AppError>>;
  findById(id: RoleId): Promise<ResultType<Role | null, AppError>>;
  deleteById(id: RoleId): Promise<ResultType<void, AppError>>;
}
