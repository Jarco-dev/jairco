import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceLimitStepButton } from "@/modules/voiceChannels/presenter/discord/components/limit/VoiceLimitStepButton.ts";

@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class DecreaseVoiceLimitButton extends VoiceLimitStepButton {
  static readonly NAME = "decreaseVoiceLimit";
  readonly name = DecreaseVoiceLimitButton.NAME;
  readonly step = -1;

  static build(stateId: string, userLimit: number): ButtonBuilder {
    return VoiceLimitStepButton.buildStep(
      DecreaseVoiceLimitButton.NAME,
      -1,
      stateId,
      userLimit,
    );
  }
}
