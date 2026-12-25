import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { RemoveMemberFromGroupsInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class RemoveMemberFromGroupsUseCase
  implements UseCase<RemoveMemberFromGroupsInput, void>
{
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
  ) {}

  async execute(
    input: RemoveMemberFromGroupsInput,
  ): Promise<ResultType<void, AppError>> {
    return this.groups.removeUserFromAll(input.guildId, input.userId);
  }
}
