import { type AnySelectMenuInteraction, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { TransferVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/TransferVoiceChannelUseCase.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import {
  buildVoiceUserSelect,
  type VoiceUserOption,
  type VoiceUserSelectBuilder,
} from "@/modules/voiceChannels/presenter/discord/lib/buildVoiceUserSelect.ts";
import {
  getHumanIds,
  getPresentIds,
} from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class TransferVoiceSelect extends SelectMenuHandler<VoiceUserSelectBuilder> {
  static readonly NAME = "transferVoice";
  readonly name = TransferVoiceSelect.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(TransferVoiceChannelUseCase)
    private transferChannel: TransferVoiceChannelUseCase,
    @inject(DiTypes.voiceChannels.VoiceChannelSync)
    private channelSync: VoiceChannelSync,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channelId?: string,
    present: VoiceUserOption[] = [],
  ): VoiceUserSelectBuilder {
    return buildVoiceUserSelect(
      CustomId.encode(TransferVoiceSelect.NAME, channelId).encoded,
      t.get("messages.voice.selectUser"),
      present,
    );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): VoiceUserSelectBuilder {
    return TransferVoiceSelect.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: AnySelectMenuInteraction,
    channelId?: string,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getCurrent(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const { channel, stored, actor } = context.value;
    if (!stored.hasOwnerRights(actor)) return errRes(AppError.unauthorized());

    const t = this.translator.forLocale(resolveLocale(i));
    const [targetId] = i.values;
    const user = userMention(targetId);
    if (!getPresentIds(channel).includes(targetId)) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.voice.targetNotInCall",
        { user },
      );
      return okRes(undefined);
    }
    if (!(await getHumanIds(channel)).includes(targetId)) {
      await replyStatus(i, t, StatusMessageType.Error, "messages.voice.isBot");
      return okRes(undefined);
    }

    const transferred = await this.transferChannel.execute({
      guildId: channel.guild.id,
      channelId: channel.id,
      actor,
      targetId,
    });
    if (transferred.isErr()) return errRes(transferred.error);
    if (transferred.value === "ownsAnother") {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "messages.voice.targetOwnsAnother",
        { user },
      );
      return okRes(undefined);
    }

    await i.deferUpdate();
    const isSynced = await this.channelSync.sync(channel, { previous: stored });
    const { components } = new StatusMessage(
      t,
      isSynced ? StatusMessageType.Success : StatusMessageType.Error,
      isSynced ? "messages.voice.transferred" : "messages.voice.syncFailed",
      { user },
    ).build();
    await i.editReply({ components });
    if (!isSynced) return okRes(undefined);
    await this.channelLogger.log(channel, "transferred", {
      actor: userMention(actor.userId),
      user,
    });
    return okRes(undefined);
  }
}
