import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceJoinRequester } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceJoinRequester.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class AcceptVoiceRequestButton extends ButtonHandler {
  static readonly NAME = "acceptVoiceRequest";
  readonly name = AcceptVoiceRequestButton.NAME;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceJoinRequester)
    private requester: VoiceJoinRequester,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(AcceptVoiceRequestButton.NAME, stateId).encoded,
      )
      .setLabel(t.get("messages.voice.request.accept"))
      .setStyle(ButtonStyle.Success);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return AcceptVoiceRequestButton.build(t, stateId);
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
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    return this.requester.answer(i, stateId, "accept");
  }
}
