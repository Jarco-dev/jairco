import { type Message, type PartialMessage, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { PunishChangedCountUseCase } from "@/modules/counting/application/usecases/PunishChangedCountUseCase.ts";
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
export class ChangedCountAnnouncer {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(PunishChangedCountUseCase)
    private punishChangedCount: PunishChangedCountUseCase,
  ) {}

  async announce(
    message: Message<true> | PartialMessage<true>,
    type: "deleted" | "edited",
  ): Promise<ResultType<void, AppError>> {
    const userId = message.author?.id;
    if (!userId) return okRes(undefined);

    const t = this.translator.forLocale(resolveLocale(message.guild));
    const result = await this.punishChangedCount.execute({
      guildId: message.guildId,
      channelId: message.channelId,
      userId,
      botUserId: message.client.user.id,
      reason: t.get(`messages.counting.${type}Reason`),
    });
    if (result.isErr()) return errRes(result.error);
    if (!result.value) return okRes(undefined);

    const current = result.value.currentCount;
    await message.channel.send(
      new StatusMessage(
        t,
        StatusMessageType.Warning,
        `messages.counting.${type}.description`,
        {
          user: userMention(userId),
          current,
          next: current + 1,
        },
        { title: `messages.counting.${type}.title` },
      ).build(),
    );
    return okRes(undefined);
  }
}
