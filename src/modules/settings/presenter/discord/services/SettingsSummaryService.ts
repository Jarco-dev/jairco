import { channelMention } from "discord.js";
import { inject, injectable } from "inversify";
import { GetCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/GetCalendarSettingsUseCase.ts";
import { GetStickerFilterChannelsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterChannelsUseCase.ts";
import { GetStickerFilterSettingsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterSettingsUseCase.ts";
import { GetCountingSettingsUseCase } from "@/modules/counting/application/usecases/GetCountingSettingsUseCase.ts";
import { GetCringeSettingsUseCase } from "@/modules/cringe/application/usecases/GetCringeSettingsUseCase.ts";
import { GetGroupsUseCase } from "@/modules/groups/application/usecases/GetGroupsUseCase.ts";
import { GetGuildSettingsUseCase } from "@/modules/guilds/application/usecases/GetGuildSettingsUseCase.ts";
import { GetRemindersSettingsUseCase } from "@/modules/reminders/application/usecases/GetRemindersSettingsUseCase.ts";
import { GetRemindersUseCase } from "@/modules/reminders/application/usecases/GetRemindersUseCase.ts";
import { REMINDER_RULES } from "@/modules/reminders/domain/rules/ReminderRules.ts";
import type { SettingsPage } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { LOCALE_NAMES } from "@/shared/kernel/values/locales.ts";

export interface SettingsSummary {
  page: SettingsPage;
  details: string[];
}

/** Describes the most important settings of each feature for the overview. */
@injectable()
export class SettingsSummaryService {
  constructor(
    @inject(GetCountingSettingsUseCase)
    private getCountingSettings: GetCountingSettingsUseCase,
    @inject(GetWordSnakeSettingsUseCase)
    private getWordSnakeSettings: GetWordSnakeSettingsUseCase,
    @inject(GetCringeSettingsUseCase)
    private getCringeSettings: GetCringeSettingsUseCase,
    @inject(GetWelcomeSettingsUseCase)
    private getWelcomeSettings: GetWelcomeSettingsUseCase,
    @inject(GetCalendarSettingsUseCase)
    private getCalendarSettings: GetCalendarSettingsUseCase,
    @inject(GetStickerFilterChannelsUseCase)
    private getStickerFilterChannels: GetStickerFilterChannelsUseCase,
    @inject(GetStickerFilterSettingsUseCase)
    private getStickerFilterSettings: GetStickerFilterSettingsUseCase,
    @inject(GetRemindersSettingsUseCase)
    private getRemindersSettings: GetRemindersSettingsUseCase,
    @inject(GetRemindersUseCase) private getReminders: GetRemindersUseCase,
    @inject(GetVoiceChannelSettingsUseCase)
    private getVoiceChannelSettings: GetVoiceChannelSettingsUseCase,
    @inject(GetGuildSettingsUseCase)
    private getGuildSettings: GetGuildSettingsUseCase,
    @inject(GetGroupsUseCase) private getGroups: GetGroupsUseCase,
  ) {}

  async getAll(
    guildId: string,
    t: LocaleTranslator,
    pages: SettingsPage[],
  ): Promise<ResultType<SettingsSummary[], AppError>> {
    const results = await Promise.all(
      pages.map((page) => this.getDetails(guildId, t, page)),
    );
    const summaries: SettingsSummary[] = [];
    for (const [index, details] of results.entries()) {
      if (details.isErr()) return errRes(details.error);
      summaries.push({ page: pages[index], details: details.value });
    }
    return okRes(summaries);
  }

  private async getDetails(
    guildId: string,
    t: LocaleTranslator,
    page: SettingsPage,
  ): Promise<ResultType<string[], AppError>> {
    switch (page) {
      case "counting":
      case "wordSnake":
      case "welcome": {
        const settings = await {
          counting: this.getCountingSettings,
          wordSnake: this.getWordSnakeSettings,
          welcome: this.getWelcomeSettings,
        }[page].execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        const { enabled, channelId } = settings.value;
        return okRes([
          this.getStatus(t, enabled),
          channelId
            ? channelMention(channelId)
            : t.get("messages.settingsOverview.noChannel"),
        ]);
      }
      case "cringe": {
        const settings = await this.getCringeSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes([this.getStatus(t, settings.value.enabled)]);
      }
      case "calendar": {
        const settings = await this.getCalendarSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        const { enabled, autoDelete } = settings.value;
        return okRes([
          this.getStatus(t, enabled),
          t.get(
            autoDelete
              ? "messages.settingsOverview.deletesOldEvents"
              : "messages.settingsOverview.keepsOldEvents",
          ),
        ]);
      }
      case "stickerFilter": {
        const settings = await this.getStickerFilterSettings.execute({
          guildId,
        });
        if (settings.isErr()) return errRes(settings.error);
        const channels = await this.getStickerFilterChannels.execute({
          guildId,
        });
        if (channels.isErr()) return errRes(channels.error);
        return okRes([
          this.getStatus(t, settings.value.enabled),
          t.get("messages.settingsOverview.channels", {
            count: channels.value.length,
          }),
        ]);
      }
      case "reminders": {
        const settings = await this.getRemindersSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        const reminders = await this.getReminders.execute({ guildId });
        if (reminders.isErr()) return errRes(reminders.error);
        return okRes([
          this.getStatus(t, settings.value.enabled),
          t.get("messages.remindersSettings.count", {
            count: reminders.value.length,
            max: REMINDER_RULES.MAX_PER_GUILD,
          }),
        ]);
      }
      case "voiceChannels": {
        const settings = await this.getVoiceChannelSettings.execute({
          guildId,
        });
        if (settings.isErr()) return errRes(settings.error);
        const { enabled, triggerChannelId } = settings.value;
        return okRes([
          this.getStatus(t, enabled),
          triggerChannelId
            ? channelMention(triggerChannelId)
            : t.get("messages.settingsOverview.noChannel"),
        ]);
      }
      case "language": {
        const settings = await this.getGuildSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes([LOCALE_NAMES[settings.value.locale]]);
      }
      case "groups": {
        const groups = await this.getGroups.execute({ guildId });
        if (groups.isErr()) return errRes(groups.error);
        return okRes([
          t.get("messages.settingsOverview.groups", {
            count: groups.value.length,
          }),
        ]);
      }
    }
  }

  private getStatus(t: LocaleTranslator, enabled: boolean): string {
    return t.get(
      enabled ? "messages.settings.enabled" : "messages.settings.disabled",
    );
  }
}
