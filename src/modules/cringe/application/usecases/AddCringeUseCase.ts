import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  AddCringeInput,
  AddCringeOutput,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import { CRINGE_RULES } from "@/modules/cringe/domain/rules/CringeRules.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { KeyValueStore } from "@/shared/application/interfaces/KeyValueStore.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class AddCringeUseCase
  implements UseCase<AddCringeInput, AddCringeOutput>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
    @inject(DiTypes.shared.KeyValueStore) private store: KeyValueStore,
  ) {}

  async execute(
    input: AddCringeInput,
  ): Promise<ResultType<AddCringeOutput, AppError>> {
    const { givenByUserId, receivedByUserId, message } = input;
    if (givenByUserId === receivedByUserId)
      return okRes({ type: "cantAddToSelf" });

    if (message) {
      const exists = await this.cringes.existsForMessage(
        message.messageDiscordId,
      );
      if (exists.isErr()) return errRes(exists.error);
      if (exists.value) return okRes({ type: "alreadyAdded" });
    }

    const cooldownKey = `cringe:cooldown:${input.guildId}:${givenByUserId}`;
    const cooldown = await this.store.get(cooldownKey);
    if (cooldown.isErr()) return errRes(cooldown.error);
    if (cooldown.value)
      return okRes({
        type: "cooldown",
        endsAt: new Date(Number(cooldown.value)),
      });

    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);
    const givenById = await this.users.ensure(givenByUserId, now);
    if (givenById.isErr()) return errRes(givenById.error);
    const receivedById = await this.users.ensure(receivedByUserId, now);
    if (receivedById.isErr()) return errRes(receivedById.error);

    const created = await this.cringes.create({
      guildId: guildId.value,
      givenById: givenById.value,
      receivedById: receivedById.value,
      message,
      createdAt: now,
    });
    if (created.isErr()) return errRes(created.error);

    const endsAt = now.getTime() + CRINGE_RULES.COOLDOWN_SECONDS * 1000;
    const stored = await this.store.set(
      cooldownKey,
      endsAt.toString(),
      CRINGE_RULES.COOLDOWN_SECONDS,
    );
    if (stored.isErr()) return errRes(stored.error);

    const count = await this.cringes.countByUser(
      input.guildId,
      receivedByUserId,
      "received",
    );
    if (count.isErr()) return errRes(count.error);
    return okRes({ type: "added", count: count.value });
  }
}
