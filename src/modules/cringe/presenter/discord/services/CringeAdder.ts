import type {
  ChatInputCommandInteraction,
  Message,
  MessageContextMenuCommandInteraction,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { AddCringeUseCase } from "@/modules/cringe/application/usecases/AddCringeUseCase.ts";
import { GetCringeSettingsUseCase } from "@/modules/cringe/application/usecases/GetCringeSettingsUseCase.ts";
import { CringeAddedMessage } from "@/modules/cringe/presenter/discord/messages/CringeAddedMessage.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

/** Adds cringe and replies, for both the command and the context menu. */
@injectable()
export class CringeAdder {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GetCringeSettingsUseCase)
    private getSettings: GetCringeSettingsUseCase,
    @inject(AddCringeUseCase) private addCringe: AddCringeUseCase,
  ) {}

  async add(
    i: ChatInputCommandInteraction | MessageContextMenuCommandInteraction,
    receivedByUserId: string,
    message?: Message,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const t = this.translator.forLocale(resolveLocale(i));

    const settings = await this.getSettings.execute({ guildId: i.guildId });
    if (settings.isErr()) return errRes(settings.error);
    if (!settings.value.enabled) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "shared.featureDisabled",
      );
      return okRes(undefined);
    }

    const result = await this.addCringe.execute({
      guildId: i.guildId,
      givenByUserId: i.user.id,
      receivedByUserId,
      message: message
        ? {
            channelDiscordId: message.channelId,
            messageDiscordId: message.id,
            content: message.content,
          }
        : null,
    });
    if (result.isErr()) return errRes(result.error);

    switch (result.value.type) {
      case "added":
        await i.reply(
          new CringeAddedMessage(
            t,
            receivedByUserId,
            result.value.count,
            message,
          ).build(),
        );
        break;
      case "cooldown":
        await replyStatus(
          i,
          t,
          StatusMessageType.Warning,
          "messages.cringe.cooldown",
          {
            timeLeft: formatDate(result.value.endsAt, "R"),
          },
        );
        break;
      default:
        await replyStatus(
          i,
          t,
          StatusMessageType.Error,
          `messages.cringe.${result.value.type}`,
        );
    }
    return okRes(undefined);
  }
}
