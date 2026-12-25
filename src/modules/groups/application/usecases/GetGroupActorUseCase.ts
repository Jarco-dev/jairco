import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GroupActorInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import { GroupActor } from "@/modules/groups/domain/values/GroupActor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetGroupActorUseCase
  implements UseCase<GroupActorInput, GroupActor>
{
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
  ) {}

  async execute(
    input: GroupActorInput,
  ): Promise<ResultType<GroupActor, AppError>> {
    const groups = await this.groups.findAllByDiscordIdInGuildByUserAndRoles(
      input.guildId,
      input.userId,
      input.roleIds,
    );
    if (groups.isErr()) return errRes(groups.error);
    return okRes(new GroupActor(input.isServerAdmin, groups.value));
  }
}
