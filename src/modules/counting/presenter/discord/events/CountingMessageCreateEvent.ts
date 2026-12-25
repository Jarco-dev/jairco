import { type Message, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { SubmitCountUseCase } from "@/modules/counting/application/usecases/SubmitCountUseCase.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { VALIDATION_EMOJIS } from "@/shared/presenter/discord/lib/validationEmojis.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class CountingMessageCreateEvent extends EventHandler<"messageCreate"> {
  readonly event = "messageCreate" as const;
  private readonly queue = new KeyedQueue();
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(SubmitCountUseCase) private submitCount: SubmitCountUseCase,
  ) {
    super();
  }

  handle(message: Message): Promise<ResultType<void, AppError>> {
    // The order of messages matters, so a channel's messages are never handled at the same time
    return this.queue.run(message.channelId, () => this.process(message));
  }

  private async process(message: Message): Promise<ResultType<void, AppError>> {
    if (!message.inGuild() || message.author.bot || message.system)
      return okRes(undefined);

    const outcome = await this.submitCount.execute({
      guildId: message.guildId,
      channelId: message.channelId,
      userId: message.author.id,
      content: message.content,
    });
    if (outcome.isErr()) return errRes(outcome.error);

    switch (outcome.value.type) {
      case "ignored":
        break;
      case "rejected":
        await message.delete();
        break;
      case "correct":
        await message.react(VALIDATION_EMOJIS.correct);
        break;
      case "incorrect":
        await message.react(VALIDATION_EMOJIS.incorrect);
        await message.reply(
          this.getIncorrectMessage(message, outcome.value).build(),
        );
        break;
    }
    return okRes(undefined);
  }

  private getIncorrectMessage(
    message: Message<true>,
    outcome: { number: number; count: number; previousHighest: number },
  ): StatusMessage {
    const { number, count, previousHighest } = outcome;
    const t = this.translator.forLocale(resolveLocale(message.guild));
    const params = {
      user: userMention(message.author.id),
      number,
      expected: count + 1,
      count,
      highest: previousHighest,
    };
    if (count > previousHighest) {
      return new StatusMessage(
        t,
        StatusMessageType.Record,
        "messages.counting.newHighest.description",
        params,
        {
          title: "messages.counting.newHighest.title",
          hint: "messages.counting.newHighest.hint",
        },
      );
    }
    return new StatusMessage(
      t,
      StatusMessageType.Error,
      "messages.counting.incorrect.description",
      params,
      {
        title:
          count > 0
            ? "messages.counting.incorrect.title"
            : "messages.counting.incorrect.titleNoStreak",
        hint: "messages.counting.incorrect.hint",
        emoji: count > 0 ? "💥" : undefined,
      },
    );
  }
}
