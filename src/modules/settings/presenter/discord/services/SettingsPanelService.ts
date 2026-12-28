import type {
  ChatInputCommandInteraction,
  Guild,
  Interaction,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/GetCalendarSettingsUseCase.ts";
import { GetStickerFilterChannelsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterChannelsUseCase.ts";
import { GetStickerFilterSettingsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterSettingsUseCase.ts";
import { GetCountingBlacklistEntryUseCase } from "@/modules/counting/application/usecases/GetCountingBlacklistEntryUseCase.ts";
import { GetCountingBlacklistUseCase } from "@/modules/counting/application/usecases/GetCountingBlacklistUseCase.ts";
import { GetCountingSettingsUseCase } from "@/modules/counting/application/usecases/GetCountingSettingsUseCase.ts";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import { GetCringeSettingsUseCase } from "@/modules/cringe/application/usecases/GetCringeSettingsUseCase.ts";
import { GetGroupsUseCase } from "@/modules/groups/application/usecases/GetGroupsUseCase.ts";
import { GetGroupUseCase } from "@/modules/groups/application/usecases/GetGroupUseCase.ts";
import { GetMemberPermissionsUseCase } from "@/modules/groups/application/usecases/GetMemberPermissionsUseCase.ts";
import { GetGuildSettingsUseCase } from "@/modules/guilds/application/usecases/GetGuildSettingsUseCase.ts";
import { GetRemindersSettingsUseCase } from "@/modules/reminders/application/usecases/GetRemindersSettingsUseCase.ts";
import { GetRemindersUseCase } from "@/modules/reminders/application/usecases/GetRemindersUseCase.ts";
import { GetReminderUseCase } from "@/modules/reminders/application/usecases/GetReminderUseCase.ts";
import { CalendarSettingsMessage } from "@/modules/settings/presenter/discord/messages/CalendarSettingsMessage.ts";
import { CountingBlacklistEntryMessage } from "@/modules/settings/presenter/discord/messages/CountingBlacklistEntryMessage.ts";
import { CountingSettingsMessage } from "@/modules/settings/presenter/discord/messages/CountingSettingsMessage.ts";
import { CringeSettingsMessage } from "@/modules/settings/presenter/discord/messages/CringeSettingsMessage.ts";
import { GroupMemberMessage } from "@/modules/settings/presenter/discord/messages/GroupMemberMessage.ts";
import { GroupSettingsMessage } from "@/modules/settings/presenter/discord/messages/GroupSettingsMessage.ts";
import { GroupsSettingsMessage } from "@/modules/settings/presenter/discord/messages/GroupsSettingsMessage.ts";
import { LanguageSettingsMessage } from "@/modules/settings/presenter/discord/messages/LanguageSettingsMessage.ts";
import { ReminderSettingsMessage } from "@/modules/settings/presenter/discord/messages/ReminderSettingsMessage.ts";
import { RemindersSettingsMessage } from "@/modules/settings/presenter/discord/messages/RemindersSettingsMessage.ts";
import { SettingsOverviewMessage } from "@/modules/settings/presenter/discord/messages/SettingsOverviewMessage.ts";
import { StickerFilterSettingsMessage } from "@/modules/settings/presenter/discord/messages/StickerFilterSettingsMessage.ts";
import { VoiceChannelsSettingsMessage } from "@/modules/settings/presenter/discord/messages/VoiceChannelsSettingsMessage.ts";
import { WelcomeSettingsMessage } from "@/modules/settings/presenter/discord/messages/WelcomeSettingsMessage.ts";
import { WordSnakeSettingsMessage } from "@/modules/settings/presenter/discord/messages/WordSnakeSettingsMessage.ts";
import { SettingsAccess } from "@/modules/settings/presenter/discord/services/SettingsAccess.ts";
import { SettingsSummaryService } from "@/modules/settings/presenter/discord/services/SettingsSummaryService.ts";
import {
  type SettingsPanelData,
  SettingsPanelState,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

const SELECT_LIMIT = 25;

@injectable()
export class SettingsPanelService extends BasePanel<SettingsPanelData> {
  protected readonly definition = SettingsPanelState;
  protected readonly ephemeral = true;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(SettingsAccess) private access: SettingsAccess,
    @inject(SettingsSummaryService) private summaries: SettingsSummaryService,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(GetCountingSettingsUseCase)
    private getCountingSettings: GetCountingSettingsUseCase,
    @inject(GetCountingBlacklistUseCase)
    private getCountingBlacklist: GetCountingBlacklistUseCase,
    @inject(GetCountingBlacklistEntryUseCase)
    private getCountingBlacklistEntry: GetCountingBlacklistEntryUseCase,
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
    @inject(GetReminderUseCase) private getReminder: GetReminderUseCase,
    @inject(GetVoiceChannelSettingsUseCase)
    private getVoiceChannelSettings: GetVoiceChannelSettingsUseCase,
    @inject(GetGuildSettingsUseCase)
    private getGuildSettings: GetGuildSettingsUseCase,
    @inject(GetGroupsUseCase) private getGroups: GetGroupsUseCase,
    @inject(GetGroupUseCase) private getGroup: GetGroupUseCase,
    @inject(GetMemberPermissionsUseCase)
    private getMemberPermissions: GetMemberPermissionsUseCase,
  ) {
    super(states, translator);
  }

  protected async render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<SettingsPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const allowedPages = await this.access.getAllowedPages(i);
    if (allowedPages.isErr()) return errRes(allowedPages.error);
    if (allowedPages.value.length === 0)
      return errRes(AppError.unauthorized("User can't change any settings"));
    const { page } = state.data;
    if (page === "overview") {
      const summaries = await this.summaries.getAll(
        i.guildId,
        t,
        allowedPages.value,
      );
      if (summaries.isErr()) return errRes(summaries.error);
      return okRes(
        new SettingsOverviewMessage(t, state.id, summaries.value).build(),
      );
    }
    if (!allowedPages.value.includes(page))
      return errRes(AppError.unauthorized("User is missing permissions"));

    const { guildId } = i;
    switch (page) {
      case "counting":
        return this.renderCounting(i, i.guild, t, state);
      case "wordSnake": {
        const settings = await this.getWordSnakeSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new WordSnakeSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "cringe": {
        const settings = await this.getCringeSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new CringeSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "welcome": {
        const settings = await this.getWelcomeSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new WelcomeSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "calendar": {
        const settings = await this.getCalendarSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new CalendarSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "stickerFilter": {
        const settings = await this.getStickerFilterSettings.execute({
          guildId,
        });
        if (settings.isErr()) return errRes(settings.error);
        const channelIds = await this.getStickerFilterChannels.execute({
          guildId,
        });
        if (channelIds.isErr()) return errRes(channelIds.error);
        const shown = await this.showSelectPage(state, channelIds.value);
        if (shown.isErr()) return errRes(shown.error);
        return okRes(
          new StickerFilterSettingsMessage(
            t,
            state.id,
            settings.value,
            shown.value,
          ).build(),
        );
      }
      case "reminders":
        return this.renderReminders(guildId, t, state);
      case "voiceChannels": {
        const settings = await this.getVoiceChannelSettings.execute({
          guildId,
        });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new VoiceChannelsSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "language": {
        const settings = await this.getGuildSettings.execute({ guildId });
        if (settings.isErr()) return errRes(settings.error);
        return okRes(
          new LanguageSettingsMessage(t, state.id, settings.value).build(),
        );
      }
      case "groups":
        return this.renderGroups(i, i.guild, t, state);
    }
  }

  private async renderCounting(
    i: Interaction,
    guild: Guild,
    t: LocaleTranslator,
    state: State<SettingsPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    const permissions = await this.permissions.getPermissions(i);
    if (permissions.isErr()) return errRes(permissions.error);
    const canManageBlacklist = permissions.value.has("ManageCountingBlacklist");
    const { selectedId } = state.data;
    if (canManageBlacklist && selectedId !== null) {
      const entry = await this.getCountingBlacklistEntry.execute({
        guildId: guild.id,
        entryId: selectedId,
      });
      if (entry.isErr()) return errRes(entry.error);
      if (entry.value)
        return okRes(
          new CountingBlacklistEntryMessage(t, state.id, entry.value).build(),
        );
    }

    const settings = await this.getCountingSettings.execute({
      guildId: guild.id,
    });
    if (settings.isErr()) return errRes(settings.error);
    const blacklist = canManageBlacklist
      ? await this.getNamedBlacklist(guild, state.data.index)
      : okRes(null);
    if (blacklist.isErr()) return errRes(blacklist.error);
    return okRes(
      new CountingSettingsMessage(
        t,
        state.id,
        permissions.value.has("ManageCounting") ? settings.value : null,
        blacklist.value,
      ).build(),
    );
  }

  private async getNamedBlacklist(
    guild: Guild,
    page: number,
  ): Promise<
    ResultType<Page<{ entry: CountingBlacklistEntry; name: string }>, AppError>
  > {
    const entries = await this.getCountingBlacklist.execute({
      guildId: guild.id,
      page,
    });
    if (entries.isErr()) return errRes(entries.error);
    const items = await Promise.all(
      entries.value.items.map(async (entry) => {
        const user = await guild.client.users
          .fetch(entry.userDiscordId)
          .catch(() => null);
        return { entry, name: user?.username ?? entry.userDiscordId };
      }),
    );
    return okRes({ ...entries.value, items });
  }

  private async renderReminders(
    guildId: string,
    t: LocaleTranslator,
    state: State<SettingsPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    const { selectedId } = state.data;
    if (selectedId !== null) {
      const reminder = await this.getReminder.execute({
        guildId,
        reminderId: selectedId,
      });
      if (reminder.isErr()) return errRes(reminder.error);
      if (reminder.value)
        return okRes(
          new ReminderSettingsMessage(t, state.id, reminder.value).build(),
        );
    }

    const settings = await this.getRemindersSettings.execute({ guildId });
    if (settings.isErr()) return errRes(settings.error);
    const reminders = await this.getReminders.execute({ guildId });
    if (reminders.isErr()) return errRes(reminders.error);
    return okRes(
      new RemindersSettingsMessage(
        t,
        state.id,
        settings.value,
        reminders.value,
      ).build(),
    );
  }

  private async renderGroups(
    i: Interaction,
    guild: Guild,
    t: LocaleTranslator,
    state: State<SettingsPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    const { selectedId, memberId, groupTab } = state.data;
    if (memberId !== null)
      return this.renderGroupMember(guild, t, state.id, memberId);

    if (selectedId === null) {
      const groups = await this.getGroups.execute({ guildId: guild.id });
      if (groups.isErr()) return errRes(groups.error);
      return okRes(
        new GroupsSettingsMessage(t, state.id, groups.value).build(),
      );
    }

    const actor = await this.permissions.getGroupActor(i);
    if (actor.isErr()) return errRes(actor.error);
    const details = await this.getGroup.execute({
      guildId: guild.id,
      groupId: selectedId,
      actor: actor.value,
    });
    if (details.isErr()) return errRes(details.error);
    const shown = await this.showSelectPage(
      state,
      groupTab === "users"
        ? details.value.userDiscordIds
        : details.value.roleDiscordIds,
    );
    if (shown.isErr()) return errRes(shown.error);
    return okRes(
      new GroupSettingsMessage(t, state, details.value, shown.value).build(),
    );
  }

  private async renderGroupMember(
    guild: Guild,
    t: LocaleTranslator,
    stateId: string,
    userId: string,
  ): Promise<ResultType<MessageResponse, AppError>> {
    const member = await guild.members.fetch(userId).catch(() => null);
    const groups = await this.getMemberPermissions.execute({
      guildId: guild.id,
      userId,
      roleIds: member?.roles.cache.map((role) => role.id) ?? [],
    });
    if (groups.isErr()) return errRes(groups.error);
    let permissions = AppPermissionBitField.unsafe(groups.value.permissions);
    if (member) {
      const memberPermissions = await this.permissions.getForMember(member);
      if (memberPermissions.isErr()) return errRes(memberPermissions.error);
      permissions = memberPermissions.value;
    }
    return okRes(
      new GroupMemberMessage(
        t,
        stateId,
        userId,
        groups.value.groupNames,
        permissions.toArray(),
      ).build(),
    );
  }

  /** Pages a select menu, and remembers what it shows so the handler knows what was removed. */
  private async showSelectPage(
    state: State<SettingsPanelData>,
    ids: string[],
  ): Promise<ResultType<Page<string>, AppError>> {
    // Counts one item extra, so there's always an empty spot to add something
    const { skip, take, ...pagination } = paginate(
      state.data.index,
      ids.length + 1,
      SELECT_LIMIT,
    );
    const items = ids.slice(skip, skip + take);

    const saved = await this.states.update(this.definition, state, {
      ...state.data,
      index: pagination.page,
      shownIds: items,
    });
    if (saved.isErr()) return errRes(saved.error);
    return okRes({ items, total: ids.length, ...pagination });
  }
}
