import {
  type GuildMember,
  type Interaction,
  PermissionsBitField,
} from "discord.js";
import { inject, injectable } from "inversify";
import type { GroupActorInput } from "@/modules/groups/application/dtos/GroupDto.ts";
import { GetMemberPermissionsUseCase } from "@/modules/groups/application/usecases/GetMemberPermissionsUseCase.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";

@injectable()
export class PermissionChecker {
  constructor(
    @inject(GetMemberPermissionsUseCase)
    private getMemberPermissions: GetMemberPermissionsUseCase,
  ) {}

  async check(
    i: Interaction,
    required: AppBitFieldResolvable,
  ): Promise<ResultType<boolean, AppError>> {
    if (!i.guild) return okRes(false);
    if (required === AppPermissionBitField.DefaultBit) return okRes(true);

    const permissions = await this.getPermissions(i);
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes(permissions.value.has(required));
  }

  async getPermissions(
    i: Interaction,
  ): Promise<ResultType<AppPermissionBitField, AppError>> {
    if (!i.guild) return errRes(AppError.unauthorized("Not in a server"));
    return this.getForMember(await i.guild.members.fetch(i.user.id));
  }

  async getGroupActor(
    i: Interaction,
  ): Promise<ResultType<GroupActorInput, AppError>> {
    if (!i.guild) return errRes(AppError.unauthorized("Not in a server"));
    const member = await i.guild.members.fetch(i.user.id);
    return okRes({
      guildId: member.guild.id,
      userId: member.id,
      roleIds: member.roles.cache.map((role) => role.id),
      isServerAdmin: this.isServerAdmin(member),
    });
  }

  async getForMember(
    member: GuildMember,
  ): Promise<ResultType<AppPermissionBitField, AppError>> {
    if (this.isServerAdmin(member)) {
      return okRes(AppPermissionBitField.unsafe(AppPermissionBitField.All));
    }

    const permissions = await this.getMemberPermissions.execute({
      guildId: member.guild.id,
      userId: member.id,
      roleIds: member.roles.cache.map((role) => role.id),
    });
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes(AppPermissionBitField.unsafe(permissions.value.permissions));
  }

  private isServerAdmin(member: GuildMember): boolean {
    return (
      member.id === member.guild.ownerId ||
      member.permissions.has(PermissionsBitField.Flags.Administrator)
    );
  }
}
