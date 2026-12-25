import { and, or } from "@prisma/orm-postgres/orm-client";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import type { GroupId } from "@/modules/groups/domain/values/GroupId.ts";
import { GroupMapper } from "@/modules/groups/infrastructure/mappers/GroupMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaGroupRepository implements GroupRepository {
  private repo: PrismaRepository<"Group">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Group");
  }

  async save(group: Group): Promise<ResultType<Group, AppError>> {
    const data = {
      guildId: group.guildId.value,
      name: group.name.value,
      permissions: group.permissions.value,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    };

    const roleIds = group.roleIds.map((roleId) => roleId.value);
    const userIds = group.userIds.map((userId) => userId.value);

    try {
      const id = await this.db.client.transaction(async (tx) => {
        const { Group, GroupRole, GroupUser } = tx.orm.public;
        const { id: groupId } = group.id
          ? await Group.where({ id: group.id.value })
              .updateAll(data)
              .firstOrThrow()
          : await Group.create(data);

        await GroupRole.where({ groupId }).deleteAll();
        await GroupUser.where({ groupId }).deleteAll();
        await GroupRole.createAndCount(
          roleIds.map((roleId) => ({ groupId, roleId })),
        );
        await GroupUser.createAndCount(
          userIds.map((userId) => ({ groupId, userId })),
        );
        return groupId;
      });
      const dbGroup = await this.withMembers().where({ id }).firstOrThrow();
      return okRes(GroupMapper.toDomain(dbGroup));
    } catch (error) {
      this.logger.error("Failed to save group", {
        error,
        data,
        roleIds,
        userIds,
      });
      return errRes(AppError.internal("Failed to save group"));
    }
  }

  async findById(id: GroupId): Promise<ResultType<Group | null, AppError>> {
    try {
      const dbGroup = await this.withMembers().where({ id: id.value }).first();

      return okRes(dbGroup ? GroupMapper.toDomain(dbGroup) : null);
    } catch (error) {
      this.logger.error("Failed to find group by id", { error, id: id.value });
      return errRes(AppError.internal("Failed to find group by id"));
    }
  }

  async findByIdInGuild(
    guildDiscordId: string,
    id: GroupId,
  ): Promise<ResultType<Group | null, AppError>> {
    try {
      const dbGroup = await this.withMembers()
        .where({ id: id.value })
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(dbGroup ? GroupMapper.toDomain(dbGroup) : null);
    } catch (error) {
      this.logger.error("Failed to find group in guild", {
        error,
        guildDiscordId,
        id: id.value,
      });
      return errRes(AppError.internal("Failed to find group in guild"));
    }
  }

  async findAllByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<Group[], AppError>> {
    try {
      const dbGroups = await this.withMembers()
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .orderBy((group) => group.name.asc())
        .all();
      return okRes(dbGroups.map((group) => GroupMapper.toDomain(group)));
    } catch (error) {
      this.logger.error("Failed to find groups of guild", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find groups of guild"));
    }
  }

  async removeUserFromAll(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.db.client.orm.public.GroupUser.where((member) =>
        and(
          member.User.some({ discordId: userDiscordId }),
          member.Group.some((group) =>
            group.Guild.some({ discordId: guildDiscordId }),
          ),
        ),
      ).deleteAndCount();
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to remove user from groups", {
        error,
        guildDiscordId,
        userDiscordId,
      });
      return errRes(AppError.internal("Failed to remove user from groups"));
    }
  }

  async findAllByDiscordIdInGuildByUserAndRoles(
    guildId: string,
    userDiscordId: string,
    roleDiscordIds: string[],
  ): Promise<ResultType<Group[], AppError>> {
    try {
      const dbGroups = await this.withMembers()
        .where((group) => group.Guild.some({ discordId: guildId }))
        .where((group) =>
          or(
            group.Users.some({ discordId: userDiscordId }),
            group.Roles.some((role) => role.discordId.in(roleDiscordIds)),
          ),
        )
        .all();

      return okRes(dbGroups.map((group) => GroupMapper.toDomain(group)));
    } catch (error) {
      this.logger.error("Failed to find groups by user and roles", {
        error,
        guildId,
        userDiscordId,
        roleDiscordIds,
      });
      return errRes(
        AppError.internal("Failed to find groups by user and roles"),
      );
    }
  }

  async deleteById(id: GroupId): Promise<ResultType<void, AppError>> {
    try {
      const deleted = await this.repo.where({ id: id.value }).deleteFirst();
      if (!deleted) throw new Error("Record to delete not found");
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete group by id", {
        error,
        id: id.value,
      });
      return errRes(AppError.internal("Failed to delete group by id"));
    }
  }

  private withMembers() {
    return this.repo
      .include("Roles", (roles) => roles.select("id"))
      .include("Users", (users) => users.select("id"));
  }
}
