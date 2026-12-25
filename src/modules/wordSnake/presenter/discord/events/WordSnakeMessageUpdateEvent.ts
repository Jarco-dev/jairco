import type { ClientEvents } from "discord.js";
import { inject, injectable } from "inversify";
import { ChangedWordAnnouncer } from "@/modules/wordSnake/presenter/discord/services/ChangedWordAnnouncer.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { isValidated } from "@/shared/presenter/discord/lib/validationEmojis.ts";

@injectable()
export class WordSnakeMessageUpdateEvent extends EventHandler<"messageUpdate"> {
  readonly event = "messageUpdate" as const;
  constructor(
    @inject(ChangedWordAnnouncer) private announcer: ChangedWordAnnouncer,
  ) {
    super();
  }

  async handle(
    ...[oldMessage, newMessage]: ClientEvents["messageUpdate"]
  ): Promise<ResultType<void, AppError>> {
    if (!newMessage.inGuild() || !isValidated(newMessage))
      return okRes(undefined);
    if (
      this.getFirstWord(oldMessage.content) ===
      this.getFirstWord(newMessage.content)
    )
      return okRes(undefined);
    return this.announcer.announce(newMessage, "edited");
  }

  private getFirstWord(content: string | null): string | undefined {
    return content?.trim().split(/\s+/)[0]?.toLowerCase();
  }
}
