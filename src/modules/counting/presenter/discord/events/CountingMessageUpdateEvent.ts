import type { ClientEvents } from "discord.js";
import { inject, injectable } from "inversify";
import { ChangedCountAnnouncer } from "@/modules/counting/presenter/discord/services/ChangedCountAnnouncer.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { isValidated } from "@/shared/presenter/discord/lib/validationEmojis.ts";

@injectable()
export class CountingMessageUpdateEvent extends EventHandler<"messageUpdate"> {
  readonly event = "messageUpdate" as const;
  constructor(
    @inject(ChangedCountAnnouncer) private announcer: ChangedCountAnnouncer,
  ) {
    super();
  }

  async handle(
    ...[oldMessage, newMessage]: ClientEvents["messageUpdate"]
  ): Promise<ResultType<void, AppError>> {
    if (!newMessage.inGuild() || !isValidated(newMessage))
      return okRes(undefined);
    if (parseInt(oldMessage.content ?? "") === parseInt(newMessage.content))
      return okRes(undefined);
    return this.announcer.announce(newMessage, "edited");
  }
}
