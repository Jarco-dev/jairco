import { type AnySelectMenuInteraction, userMention } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import {
  buildVoiceUserSelect,
  type VoiceUserOption,
  type VoiceUserSelectBuilder,
} from "@/modules/voiceChannels/presenter/discord/lib/buildVoiceUserSelect.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceModerator } from "@/modules/voiceChannels/presenter/discord/services/VoiceModerator.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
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
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class KickVoiceSelect extends SelectMenuHandler<VoiceUserSelectBuilder> {
  static readonly NAME = "kickVoice";
  readonly name = KickVoiceSelect.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(VoiceModerator) private moderator: VoiceModerator,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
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
      CustomId.encode(KickVoiceSelect.NAME, channelId).encoded,
      t.get("messages.voice.selectUser"),
      present,
    );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): VoiceUserSelectBuilder {
    return KickVoiceSelect.build(t, channelId);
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
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const t = this.translator.forLocale(resolveLocale(i));
    const { channel, actor } = context.value;
    const [targetId] = i.values;
    if (!getPresentIds(channel).includes(targetId)) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.voice.targetNotInCall",
        { user: userMention(targetId) },
      );
      return okRes(undefined);
    }
    const canKick = await this.moderator.canKick(context.value, targetId);
    if (canKick.isErr()) return errRes(canKick.error);
    if (!canKick.value) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "messages.voice.cantModerate",
        { users: userMention(targetId) },
      );
      return okRes(undefined);
    }

    const applied = await this.dashboard.update(i, channel, {
      view: "people",
      apply: () => this.moderator.disconnect(channel, targetId),
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value)
      await this.channelLogger.log(channel, "kicked", {
        actor: userMention(actor.userId),
        user: userMention(targetId),
      });
    return okRes(undefined);
  }
}
