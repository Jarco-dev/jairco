import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetGroupsInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetGroupsUseCase implements UseCase<GetGroupsInput, Group[]> {
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
  ) {}

  async execute(input: GetGroupsInput): Promise<ResultType<Group[], AppError>> {
    return this.groups.findAllByGuildDiscordId(input.guildId);
  }
}
