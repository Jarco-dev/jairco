import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CreateGroupInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import { Group } from "@/modules/groups/domain/entities/Group.ts";
import { MAX_GROUPS_PER_GUILD } from "@/modules/groups/domain/rules/GroupNameRules.ts";
import { GroupName } from "@/modules/groups/domain/values/GroupName.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";

@injectable()
export class CreateGroupUseCase implements UseCase<CreateGroupInput, Group> {
  constructor(
    @inject(DiTypes.groups.GroupRepository) private groups: GroupRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(input: CreateGroupInput): Promise<ResultType<Group, AppError>> {
    const name = GroupName.create(input.name);
    if (name.isErr()) return errRes(name.error);

    const existing = await this.groups.findAllByGuildDiscordId(input.guildId);
    if (existing.isErr()) return errRes(existing.error);
    if (existing.value.length >= MAX_GROUPS_PER_GUILD) {
      return errRes(
        AppError.conflict("Too many groups", { max: MAX_GROUPS_PER_GUILD }),
      );
    }
    if (
      existing.value.some(
        (group) =>
          group.name.value.toLowerCase() === name.value.value.toLowerCase(),
      )
    ) {
      return errRes(AppError.conflict("Group name is already in use"));
    }

    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);
    const group = Group.create({
      guildId: guildId.value,
      name: name.value,
      permissions: AppPermissionBitField.unsafe(
        AppPermissionBitField.DefaultBit,
      ),
      createdAt: now,
      updatedAt: now,
      roleIds: [],
      userIds: [],
    });
    if (group.isErr()) return errRes(group.error);
    return this.groups.save(group.value);
  }
}
