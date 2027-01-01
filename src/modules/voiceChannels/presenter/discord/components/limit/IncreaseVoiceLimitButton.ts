import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceLimitStepButton } from "@/modules/voiceChannels/presenter/discord/components/limit/VoiceLimitStepButton.ts";

@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class IncreaseVoiceLimitButton extends VoiceLimitStepButton {
  static readonly NAME = "increaseVoiceLimit";
  readonly name = IncreaseVoiceLimitButton.NAME;
  readonly step = 1;

  static build(stateId: string, userLimit: number): ButtonBuilder {
    return VoiceLimitStepButton.buildStep(
      IncreaseVoiceLimitButton.NAME,
      1,
      stateId,
      userLimit,
    );
  }
}
