import type { Message, PartialMessage } from "discord.js";
import { inject, injectable } from "inversify";
import { ChangedCountAnnouncer } from "@/modules/counting/presenter/discord/services/ChangedCountAnnouncer.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { isValidated } from "@/shared/presenter/discord/lib/validationEmojis.ts";

@injectable()
export class CountingMessageDeleteEvent extends EventHandler<"messageDelete"> {
  readonly event = "messageDelete" as const;
  constructor(
    @inject(ChangedCountAnnouncer) private announcer: ChangedCountAnnouncer,
  ) {
    super();
  }

  async handle(
    message: Message | PartialMessage,
  ): Promise<ResultType<void, AppError>> {
    if (!message.inGuild() || !isValidated(message)) return okRes(undefined);
    return this.announcer.announce(message, "deleted");
  }
}
