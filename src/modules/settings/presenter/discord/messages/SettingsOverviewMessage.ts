import {
  type ButtonBuilder,
  ContainerBuilder,
  MessageFlags,
  SeparatorBuilder,
} from "discord.js";
import { OpenCalendarSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenCalendarSettingsButton.ts";
import { OpenCountingSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenCountingSettingsButton.ts";
import { OpenCringeSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenCringeSettingsButton.ts";
import { OpenGroupsSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenGroupsSettingsButton.ts";
import { OpenLanguageSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenLanguageSettingsButton.ts";
import { OpenRemindersSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenRemindersSettingsButton.ts";
import { OpenStickerFilterSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenStickerFilterSettingsButton.ts";
import { OpenVoiceChannelsSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenVoiceChannelsSettingsButton.ts";
import { OpenWelcomeSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenWelcomeSettingsButton.ts";
import { OpenWordSnakeSettingsButton } from "@/modules/settings/presenter/discord/components/overview/OpenWordSnakeSettingsButton.ts";
import type { SettingsSummary } from "@/modules/settings/presenter/discord/services/SettingsSummaryService.ts";
import type { SettingsPage } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

export class SettingsOverviewMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly summaries: SettingsSummary[],
  ) {}

  build(): MessageResponse {
    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) =>
        c.setContent(`## ⚙️ ${this.t.get("messages.settingsOverview.title")}`),
      )
      .addSeparatorComponents(new SeparatorBuilder());

    for (const { page, details } of this.summaries) {
      const { title, button } = this.getItem(page);
      container.addSectionComponents((section) =>
        section
          .addTextDisplayComponents((c) =>
            c.setContent(`**${title}**\n${details.join(" · ")}`),
          )
          .setButtonAccessory(button),
      );
    }
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }

  private getItem(page: SettingsPage): {
    title: string;
    button: ButtonBuilder;
  } {
    const { t, stateId } = this;
    switch (page) {
      case "counting":
        return {
          title: `🔢 ${t.get("messages.countingSettings.title")}`,
          button: OpenCountingSettingsButton.build(t, stateId),
        };
      case "wordSnake":
        return {
          title: `🐍 ${t.get("messages.wordSnakeSettings.title")}`,
          button: OpenWordSnakeSettingsButton.build(t, stateId),
        };
      case "cringe":
        return {
          title: `😬 ${t.get("messages.cringeSettings.title")}`,
          button: OpenCringeSettingsButton.build(t, stateId),
        };
      case "welcome":
        return {
          title: `👋 ${t.get("messages.welcomeSettings.title")}`,
          button: OpenWelcomeSettingsButton.build(t, stateId),
        };
      case "calendar":
        return {
          title: `📅 ${t.get("messages.calendarSettings.title")}`,
          button: OpenCalendarSettingsButton.build(t, stateId),
        };
      case "stickerFilter":
        return {
          title: `🧹 ${t.get("messages.stickerFilterSettings.title")}`,
          button: OpenStickerFilterSettingsButton.build(t, stateId),
        };
      case "reminders":
        return {
          title: `⏰ ${t.get("messages.remindersSettings.title")}`,
          button: OpenRemindersSettingsButton.build(t, stateId),
        };
      case "voiceChannels":
        return {
          title: `🔊 ${t.get("messages.voiceChannelsSettings.title")}`,
          button: OpenVoiceChannelsSettingsButton.build(t, stateId),
        };
      case "language":
        return {
          title: `🌐 ${t.get("messages.languageSettings.title")}`,
          button: OpenLanguageSettingsButton.build(t, stateId),
        };
      case "groups":
        return {
          title: `👥 ${t.get("messages.groupsSettings.title")}`,
          button: OpenGroupsSettingsButton.build(t, stateId),
        };
    }
  }
}
