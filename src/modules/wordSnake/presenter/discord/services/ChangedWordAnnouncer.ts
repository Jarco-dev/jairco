import { type Message, type PartialMessage, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCurrentWordUseCase } from "@/modules/wordSnake/application/usecases/GetCurrentWordUseCase.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class ChangedWordAnnouncer {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GetCurrentWordUseCase)
    private getCurrentWord: GetCurrentWordUseCase,
  ) {}

  async announce(
    message: Message<true> | PartialMessage<true>,
    type: "deleted" | "edited",
  ): Promise<ResultType<void, AppError>> {
    if (!message.author) return okRes(undefined);

    const current = await this.getCurrentWord.execute({
      guildId: message.guildId,
      channelId: message.channelId,
    });
    if (current.isErr()) return errRes(current.error);
    if (!current.value) return okRes(undefined);

    const t = this.translator.forLocale(resolveLocale(message.guild));
    await message.channel.send(
      new StatusMessage(
        t,
        StatusMessageType.Warning,
        `messages.wordSnake.${type}.description`,
        {
          user: userMention(message.author.id),
          word: current.value.word,
          letter: current.value.nextLetter,
        },
        { title: `messages.wordSnake.${type}.title` },
      ).build(),
    );
    return okRes(undefined);
  }
}
