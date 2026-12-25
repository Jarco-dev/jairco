import type { ClientEvents } from "discord.js";
import { inject, injectable } from "inversify";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { VALIDATION_EMOJIS } from "@/shared/presenter/discord/lib/validationEmojis.ts";

/** Only the bot may use the reactions that mark a message as validated. */
@injectable()
export class WordSnakeReactionAddEvent extends EventHandler<"messageReactionAdd"> {
  readonly event = "messageReactionAdd" as const;
  constructor(
    @inject(GetWordSnakeSettingsUseCase)
    private getSettings: GetWordSnakeSettingsUseCase,
  ) {
    super();
  }

  async handle(
    ...[reaction, user]: ClientEvents["messageReactionAdd"]
  ): Promise<ResultType<void, AppError>> {
    const { guildId, channelId } = reaction.message;
    const emoji = reaction.emoji.name;
    if (!guildId || user.id === reaction.client.user.id)
      return okRes(undefined);
    if (
      emoji !== VALIDATION_EMOJIS.correct &&
      emoji !== VALIDATION_EMOJIS.incorrect
    )
      return okRes(undefined);

    const settings = await this.getSettings.execute({ guildId });
    if (settings.isErr()) return errRes(settings.error);
    if (settings.value.enabled && settings.value.channelId === channelId)
      await reaction.users.remove(user.id);
    return okRes(undefined);
  }
}
