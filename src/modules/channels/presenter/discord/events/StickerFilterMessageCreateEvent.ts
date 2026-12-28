import type { Message } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { StickerFilterDeletions } from "@/modules/channels/application/metrics/ChannelMetrics.ts";
import { IsStickerFilterEnabledUseCase } from "@/modules/channels/application/usecases/IsStickerFilterEnabledUseCase.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

@injectable()
export class StickerFilterMessageCreateEvent extends EventHandler<"messageCreate"> {
  readonly event = "messageCreate" as const;
  constructor(
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(IsStickerFilterEnabledUseCase)
    private isStickerFilterEnabled: IsStickerFilterEnabledUseCase,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
  ) {
    super();
  }

  async handle(message: Message): Promise<ResultType<void, AppError>> {
    if (!message.inGuild() || message.author.bot || message.stickers.size === 0)
      return okRes(undefined);

    const channelId = message.channel.isThread()
      ? message.channel.parentId
      : message.channelId;
    if (!channelId) return okRes(undefined);
    const isEnabled = await this.isStickerFilterEnabled.execute({
      guildId: message.guildId,
      channelId,
    });
    if (isEnabled.isErr()) return errRes(isEnabled.error);
    if (!isEnabled.value) return okRes(undefined);

    const member =
      message.member ?? (await message.guild.members.fetch(message.author.id));
    const permissions = await this.permissions.getForMember(member);
    if (permissions.isErr()) return errRes(permissions.error);
    if (permissions.value.has(AppPermissionBitField.Flags.BypassStickerFilter))
      return okRes(undefined);

    await message.delete();
    this.metrics.increment(StickerFilterDeletions, {});
    return okRes(undefined);
  }
}
