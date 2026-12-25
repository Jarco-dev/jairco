import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import type { GroupId } from "@/modules/groups/domain/values/GroupId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface GroupRepository {
  save(group: Group): Promise<ResultType<Group, AppError>>;
  findById(id: GroupId): Promise<ResultType<Group | null, AppError>>;
  findByIdInGuild(
    guildDiscordId: string,
    id: GroupId,
  ): Promise<ResultType<Group | null, AppError>>;
  findAllByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<Group[], AppError>>;
  /** Only removes the user from groups of this server. */
  removeUserFromAll(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<void, AppError>>;
  findAllByDiscordIdInGuildByUserAndRoles(
    guildDiscordId: string,
    userDiscordId: string,
    roleDiscordIds: string[],
  ): Promise<ResultType<Group[], AppError>>;
  deleteById(id: GroupId): Promise<ResultType<void, AppError>>;
}
