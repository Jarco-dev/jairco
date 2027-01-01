import {
  ActionRowBuilder,
  type MessageActionRowComponentBuilder,
} from "discord.js";
import { CustomVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/CustomVoiceLimitButton.ts";
import { DecreaseVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/DecreaseVoiceLimitButton.ts";
import { IncreaseVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/IncreaseVoiceLimitButton.ts";
import { SaveVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/SaveVoiceLimitButton.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

export class VoiceLimitMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<VoiceLimitPanelData>,
  ) {}

  build(): MessageResponse {
    const { t, state } = this;
    const { userLimit } = state.data;
    const limit = t.get("messages.voice.limitValue", {
      limit: userLimit || t.get("messages.voice.unlimited"),
    });
    return new PanelMessage({
      title: t.get("messages.voice.limit"),
      body: `**${limit}**\n-# ${t.get("messages.voice.limitSaveHint")}`,
      rows: [
        new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
          DecreaseVoiceLimitButton.build(state.id, userLimit),
          IncreaseVoiceLimitButton.build(state.id, userLimit),
          CustomVoiceLimitButton.build(t, state.id),
          SaveVoiceLimitButton.build(t, state.id),
        ),
      ],
    }).build();
  }
}
