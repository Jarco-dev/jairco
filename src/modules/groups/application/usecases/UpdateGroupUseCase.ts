import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateGroupInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { RoleRepository } from "@/modules/groups/application/interfaces/RoleRepository.ts";
import { GetGroupActorUseCase } from "@/modules/groups/application/usecases/GetGroupActorUseCase.ts";
import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import { GroupId } from "@/modules/groups/domain/values/GroupId.ts";
import type { RoleId } from "@/modules/groups/domain/values/RoleId.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateGroupUseCase implements UseCase<UpdateGroupInput, Group> {
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
    @inject(GetGroupActorUseCase) private getActor: GetGroupActorUseCase,
    @inject(DiTypes.groups.RoleRepository) private roles: RoleRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(input: UpdateGroupInput): Promise<ResultType<Group, AppError>> {
    const stored = await this.groups.findByIdInGuild(
      input.guildId,
      GroupId.unsafe(input.groupId),
    );
    if (stored.isErr()) return errRes(stored.error);
    if (!stored.value)
      return errRes(AppError.notFound("Group no longer exists"));
    const group = stored.value;

    const {
      addRoleIds,
      removeRoleIds,
      addUserIds,
      removeUserIds,
      permissions,
    } = input.changes;
    const actor = await this.getActor.execute(input.actor);
    if (actor.isErr()) return errRes(actor.error);
    if (!actor.value.canManage(group)) {
      return errRes(
        AppError.unauthorized("Can't change a group that isn't below you"),
      );
    }
    if (permissions && !actor.value.canGive(permissions)) {
      return errRes(
        AppError.validation("Group has to keep less access than you have"),
      );
    }

    const now = this.dates.now();
    const hasRole = (id: RoleId) =>
      group.roleIds.some((roleId) => roleId.value === id.value);
    const hasUser = (id: UserId) =>
      group.userIds.some((userId) => userId.value === id.value);

    if (addRoleIds?.length) {
      const ids = await this.roles.ensureAll(group.guildId, addRoleIds, now);
      if (ids.isErr()) return errRes(ids.error);
      group.addRoles(ids.value.filter((id) => !hasRole(id)));
    }
    if (removeRoleIds?.length) {
      const ids = await this.roles.ensureAll(group.guildId, removeRoleIds, now);
      if (ids.isErr()) return errRes(ids.error);
      group.removeRoles(ids.value.filter(hasRole));
    }
    if (addUserIds?.length) {
      const ids = await this.users.ensureAll(addUserIds, now);
      if (ids.isErr()) return errRes(ids.error);
      group.addUsers(ids.value.filter((id) => !hasUser(id)));
    }
    if (removeUserIds?.length) {
      const ids = await this.users.ensureAll(removeUserIds, now);
      if (ids.isErr()) return errRes(ids.error);
      group.removeUsers(ids.value.filter(hasUser));
    }
    group.setPermissions(permissions ?? group.permissions, now);
    return this.groups.save(group);
  }
}
