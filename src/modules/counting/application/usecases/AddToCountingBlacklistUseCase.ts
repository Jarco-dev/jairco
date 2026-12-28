import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { AddToCountingBlacklistInput } from "@/modules/counting/application/dtos/CountingBlacklistDto.ts";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import { COUNTING_BLACKLIST_RULES } from "@/modules/counting/domain/rules/CountingBlacklistRules.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class AddToCountingBlacklistUseCase
  implements UseCase<AddToCountingBlacklistInput, void>
{
  constructor(
    @inject(DiTypes.counting.CountingBlacklistRepository)
    private blacklist: CountingBlacklistRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: AddToCountingBlacklistInput,
  ): Promise<ResultType<void, AppError>> {
    const reason = input.reason?.trim() || null;
    if (reason && reason.length > COUNTING_BLACKLIST_RULES.MAX_REASON_LENGTH) {
      return errRes(AppError.validation("Reason is too long"));
    }

    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);
    const userId = await this.users.ensure(input.userId, now);
    if (userId.isErr()) return errRes(userId.error);
    const givenById = await this.users.ensure(input.givenByUserId, now);
    if (givenById.isErr()) return errRes(givenById.error);

    const added = await this.blacklist.add({
      guildId: guildId.value,
      userId: userId.value,
      givenById: givenById.value,
      reason,
      createdAt: now,
    });
    if (added.isErr()) return errRes(added.error);
    if (!added.value)
      return errRes(AppError.conflict("User is already blacklisted"));
    return okRes(undefined);
  }
}
