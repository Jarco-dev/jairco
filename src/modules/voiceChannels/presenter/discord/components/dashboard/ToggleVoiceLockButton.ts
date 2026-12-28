import {
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { UpdateVoiceRestrictionsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceRestrictionsUseCase.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class ToggleVoiceLockButton extends ButtonHandler {
  static readonly NAME = "toggleVoiceLock";
  readonly name = ToggleVoiceLockButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(UpdateVoiceRestrictionsUseCase)
    private updateRestrictions: UpdateVoiceRestrictionsUseCase,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channelId?: string,
    locked = false,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(ToggleVoiceLockButton.NAME, channelId).encoded,
      )
      .setLabel(t.get(locked ? "messages.voice.unlock" : "messages.voice.lock"))
      .setStyle(locked ? ButtonStyle.Primary : ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return ToggleVoiceLockButton.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: ButtonInteraction,
    channelId?: string,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);

    const { channel, stored, actor } = context.value;
    const locked = !stored.locked;
    const updated = await this.updateRestrictions.execute({
      channelId: channel.id,
      actor,
      locked,
    });
    if (updated.isErr()) return errRes(updated.error);
    const applied = await this.dashboard.update(i, channel, {
      previous: stored,
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value)
      await this.channelLogger.log(channel, locked ? "locked" : "unlocked", {
        actor: userMention(actor.userId),
      });
    return okRes(undefined);
  }
}
