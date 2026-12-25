import type { GuildMember, PartialGuildMember } from "discord.js";
import { inject, injectable } from "inversify";
import { RemoveMemberFromGroupsUseCase } from "@/modules/groups/application/usecases/RemoveMemberFromGroupsUseCase.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";

@injectable()
export class GroupMemberRemoveEvent extends EventHandler<"guildMemberRemove"> {
  readonly event = "guildMemberRemove" as const;
  constructor(
    @inject(RemoveMemberFromGroupsUseCase)
    private removeMember: RemoveMemberFromGroupsUseCase,
  ) {
    super();
  }

  async handle(
    member: GuildMember | PartialGuildMember,
  ): Promise<ResultType<void, AppError>> {
    return this.removeMember.execute({
      guildId: member.guild.id,
      userId: member.id,
    });
  }
}
