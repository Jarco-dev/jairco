import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class LimitVoiceButton extends ButtonHandler {
  static readonly NAME = "limitVoice";
  readonly name = LimitVoiceButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.voiceChannels.VoiceLimitPanel)
    private panel: Panel<VoiceLimitPanelData>,
  ) {
    super();
  }

  static build(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(LimitVoiceButton.NAME, channelId).encoded)
      .setLabel(t.get("messages.voice.limit"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return LimitVoiceButton.build(t, channelId);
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
    const { channel } = context.value;
    return this.panel.open(i, {
      ownerId: i.user.id,
      channelId: channel.id,
      userLimit: channel.userLimit,
    });
  }
}
