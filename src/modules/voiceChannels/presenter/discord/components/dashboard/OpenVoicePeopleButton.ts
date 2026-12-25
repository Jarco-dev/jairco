import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class OpenVoicePeopleButton extends ButtonHandler {
  static readonly NAME = "openVoicePeople";
  readonly name = OpenVoicePeopleButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
  ) {
    super();
  }

  static build(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(OpenVoicePeopleButton.NAME, channelId).encoded,
      )
      .setLabel(t.get("messages.voice.people"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return OpenVoicePeopleButton.build(t, channelId);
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
    return this.dashboard.openPeople(i, context.value.channel);
  }
}
