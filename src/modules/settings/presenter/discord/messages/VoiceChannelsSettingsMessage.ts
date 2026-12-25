import { type ButtonBuilder, escapeMarkdown } from "discord.js";
import { EditVoiceDefaultsButton } from "@/modules/settings/presenter/discord/components/voiceChannels/EditVoiceDefaultsButton.ts";
import { ToggleVoiceActionLogButton } from "@/modules/settings/presenter/discord/components/voiceChannels/ToggleVoiceActionLogButton.ts";
import { ToggleVoiceChannelsButton } from "@/modules/settings/presenter/discord/components/voiceChannels/ToggleVoiceChannelsButton.ts";
import { ToggleVoiceDefaultHideButton } from "@/modules/settings/presenter/discord/components/voiceChannels/ToggleVoiceDefaultHideButton.ts";
import { ToggleVoiceDefaultLockButton } from "@/modules/settings/presenter/discord/components/voiceChannels/ToggleVoiceDefaultLockButton.ts";
import { ToggleVoicePresenceLogButton } from "@/modules/settings/presenter/discord/components/voiceChannels/ToggleVoicePresenceLogButton.ts";
import { VoiceCategorySelect } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceCategorySelect.ts";
import { VoiceTriggerChannelSelect } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceTriggerChannelSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
export class VoiceChannelsSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: VoiceChannelSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId, settings } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `🔊 ${t.get("messages.voiceChannelsSettings.title")}`,
      description: t.get("messages.voiceChannelsSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: settings.isComplete,
        button: ToggleVoiceChannelsButton.build(
          t,
          stateId,
          settings.enabled,
          settings.enabled || settings.isComplete,
        ),
      },
      toggles: [
        this.getToggle(
          "locked",
          ToggleVoiceDefaultLockButton.build(t, stateId, settings.locked),
        ),
        this.getToggle(
          "hidden",
          ToggleVoiceDefaultHideButton.build(t, stateId, settings.hidden),
        ),
        this.getToggle(
          "logPresence",
          ToggleVoicePresenceLogButton.build(t, stateId, settings.logPresence),
        ),
        this.getToggle(
          "logActions",
          ToggleVoiceActionLogButton.build(t, stateId, settings.logActions),
        ),
        {
          text: t.get("messages.voiceChannelsSettings.defaults", {
            name: escapeMarkdown(settings.nameTemplate),
            limit: settings.userLimit || t.get("messages.voice.unlimited"),
            delay: settings.claimDelayMinutes,
          }),
          button: EditVoiceDefaultsButton.build(t, stateId),
        },
      ],
      rows: [
        [
          VoiceTriggerChannelSelect.build(
            t,
            stateId,
            settings.triggerChannelId,
          ),
        ],
        [VoiceCategorySelect.build(t, stateId, settings.categoryId)],
      ],
    }).build();
  }

  private getToggle(
    setting: "locked" | "hidden" | "logPresence" | "logActions",
    button: ButtonBuilder,
  ): { text: string; button: ButtonBuilder } {
    const { t } = this;
    const status = t.get(
      this.settings[setting]
        ? "messages.settings.enabled"
        : "messages.settings.disabled",
    );
    return {
      text: `**${t.get(`messages.voiceChannelsSettings.${setting}`)}**\n${status}`,
      button,
    };
  }
}
