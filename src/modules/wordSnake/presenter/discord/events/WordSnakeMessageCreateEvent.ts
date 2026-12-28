import { type Message, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import type { SubmitWordOutput } from "@/modules/wordSnake/application/dtos/SubmitWordDto.ts";
import { SubmitWordUseCase } from "@/modules/wordSnake/application/usecases/SubmitWordUseCase.ts";
import type {
  LocaleTranslator,
  TranslationKey,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { VALIDATION_EMOJIS } from "@/shared/presenter/discord/lib/validationEmojis.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

const TEMPORARY_REPLY_MS = 5_000;

@injectable()
export class WordSnakeMessageCreateEvent extends EventHandler<"messageCreate"> {
  readonly event = "messageCreate" as const;
  private readonly queue = new KeyedQueue();
  constructor(
    @inject(GuildTranslator) private guildTranslator: GuildTranslator,
    @inject(SubmitWordUseCase) private submitWord: SubmitWordUseCase,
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

    const outcome = await this.submitWord.execute({
      guildId: message.guildId,
      channelId: message.channelId,
      userId: message.author.id,
      content: message.content,
    });
    if (outcome.isErr()) return errRes(outcome.error);

    // Most messages don't get a reply, so this is only looked up when needed
    const getTranslator = () => this.guildTranslator.forGuild(message.guildId);
    switch (outcome.value.type) {
      case "ignored":
        break;
      case "rejected":
        await message.delete();
        break;
      case "duplicate":
      case "unavailable":
        await this.sendTemporary(
          message,
          await getTranslator(),
          `messages.wordSnake.${outcome.value.type}`,
        );
        await message.delete();
        break;
      case "invalidFirst":
        await message.react(VALIDATION_EMOJIS.incorrect);
        await message.reply(
          new StatusMessage(
            await getTranslator(),
            StatusMessageType.Warning,
            "messages.wordSnake.invalidFirst.description",
            undefined,
            {
              title: "messages.wordSnake.invalidFirst.title",
              hint: "messages.wordSnake.invalidFirst.hint",
            },
          ).build(),
        );
        break;
      case "correct":
        await message.react(VALIDATION_EMOJIS.correct);
        break;
      case "incorrect":
        await message.react(VALIDATION_EMOJIS.incorrect);
        await message.reply(
          this.getIncorrectMessage(
            message,
            await getTranslator(),
            outcome.value,
          ).build(),
        );
        break;
    }
    return okRes(undefined);
  }

  private getIncorrectMessage(
    message: Message<true>,
    t: LocaleTranslator,
    outcome: Extract<SubmitWordOutput, { type: "incorrect" }>,
  ): StatusMessage {
    const { length, previousHighest, wrongLetter } = outcome;
    const isRecord = length > previousHighest;
    const key = isRecord ? "newHighest" : "incorrect";
    return new StatusMessage(
      t,
      isRecord ? StatusMessageType.Record : StatusMessageType.Error,
      `messages.wordSnake.${key}.${wrongLetter ? "wrongLetter" : "invalidWord"}`,
      {
        user: userMention(message.author.id),
        word: wrongLetter?.word ?? "",
        letter: wrongLetter?.expected ?? "",
        length,
        highest: previousHighest,
      },
      {
        title: `messages.wordSnake.${key}.title`,
        hint: `messages.wordSnake.${key}.hint`,
        emoji: isRecord ? undefined : "💥",
      },
    );
  }

  private async sendTemporary(
    message: Message<true>,
    t: LocaleTranslator,
    key: TranslationKey,
  ): Promise<void> {
    const reply = await message.channel.send(
      new StatusMessage(t, StatusMessageType.Warning, key).build(),
    );
    setTimeout(() => reply.delete().catch(() => undefined), TEMPORARY_REPLY_MS);
  }
}
