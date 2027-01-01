import type { ChatInputCommandInteraction } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceLimitMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceLimitMessage.ts";
import {
  type VoiceLimitPanelData,
  VoiceLimitPanelState,
} from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";

@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class VoiceLimitPanelService extends BasePanel<VoiceLimitPanelData> {
  protected readonly definition = VoiceLimitPanelState;
  protected readonly ephemeral = true;

  protected async render(
    _i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<VoiceLimitPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    return okRes(new VoiceLimitMessage(t, state).build());
  }
}
