import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { DeleteGroupInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import { GetGroupActorUseCase } from "@/modules/groups/application/usecases/GetGroupActorUseCase.ts";
import { GroupId } from "@/modules/groups/domain/values/GroupId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class DeleteGroupUseCase implements UseCase<DeleteGroupInput, void> {
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
    @inject(GetGroupActorUseCase) private getActor: GetGroupActorUseCase,
  ) {}

  async execute(input: DeleteGroupInput): Promise<ResultType<void, AppError>> {
    const group = await this.groups.findByIdInGuild(
      input.guildId,
      GroupId.unsafe(input.groupId),
    );
    if (group.isErr()) return errRes(group.error);
    if (!group.value)
      return errRes(AppError.notFound("Group no longer exists"));
    const actor = await this.getActor.execute(input.actor);
    if (actor.isErr()) return errRes(actor.error);
    if (!actor.value.canManage(group.value)) {
      return errRes(
        AppError.unauthorized(
          "Can't delete a group with more access than you have",
        ),
      );
    }
    return this.groups.deleteById(GroupId.unsafe(input.groupId));
  }
}
