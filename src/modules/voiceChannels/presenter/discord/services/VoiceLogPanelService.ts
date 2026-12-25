import type { ChatInputCommandInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceLogMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceLogMessage.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import {
  type VoiceLogPanelData,
  VoiceLogPanelState,
} from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";

@injectable()
export class VoiceLogPanelService extends BasePanel<VoiceLogPanelData> {
  protected readonly definition = VoiceLogPanelState;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
  ) {
    super(states, translator);
  }

  protected async render(
    _i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<VoiceLogPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    const { channelId, lineCount } = state.data;
    const lines = await this.channelLogger.getLines(channelId);
    const newestFirst = lines.slice(0, lineCount).reverse();
    return okRes(new VoiceLogMessage(t, state, newestFirst).build());
  }
}
