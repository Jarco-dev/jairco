import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetMemberPermissionsInput,
  GetMemberPermissionsOutput,
} from "@/modules/groups/application/dtos/GetMemberPermissionsDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";

@injectable()
export class GetMemberPermissionsUseCase
  implements UseCase<GetMemberPermissionsInput, GetMemberPermissionsOutput>
{
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groupRepo: GroupRepository,
  ) {}

  async execute(
    input: GetMemberPermissionsInput,
  ): Promise<ResultType<GetMemberPermissionsOutput, AppError>> {
    const groups = await this.groupRepo.findAllByDiscordIdInGuildByUserAndRoles(
      input.guildId,
      input.userId,
      input.roleIds,
    );
    if (groups.isErr()) return errRes(groups.error);

    return okRes({
      permissions: AppPermissionBitField.resolve(
        groups.value.map((group) => group.permissions),
      ),
      groupNames: groups.value.map((group) => group.name.value),
    });
  }
}
