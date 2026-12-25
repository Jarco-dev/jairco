import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetGroupInput,
  GetGroupOutput,
} from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { RoleRepository } from "@/modules/groups/application/interfaces/RoleRepository.ts";
import { GetGroupActorUseCase } from "@/modules/groups/application/usecases/GetGroupActorUseCase.ts";
import { GroupId } from "@/modules/groups/domain/values/GroupId.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetGroupUseCase implements UseCase<GetGroupInput, GetGroupOutput> {
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
    @inject(GetGroupActorUseCase) private getActor: GetGroupActorUseCase,
    @inject(DiTypes.groups.RoleRepository) private roles: RoleRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
  ) {}

  async execute(
    input: GetGroupInput,
  ): Promise<ResultType<GetGroupOutput, AppError>> {
    const group = await this.groups.findByIdInGuild(
      input.guildId,
      GroupId.unsafe(input.groupId),
    );
    if (group.isErr()) return errRes(group.error);
    if (!group.value)
      return errRes(AppError.notFound("Group no longer exists"));

    const roles = await this.roles.findAllByIds(group.value.roleIds);
    if (roles.isErr()) return errRes(roles.error);
    const users = await this.users.findAllByIds(group.value.userIds);
    if (users.isErr()) return errRes(users.error);
    const actor = await this.getActor.execute(input.actor);
    if (actor.isErr()) return errRes(actor.error);
    return okRes({
      group: group.value,
      canManage: actor.value.canManage(group.value),
      grantable: actor.value.getGrantable(),
      roleDiscordIds: roles.value.map((role) => role.discordId),
      userDiscordIds: users.value.map((user) => user.discordId),
    });
  }
}
