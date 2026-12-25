import {
  ChannelSelectMenuBuilder,
  ChannelType,
  channelMention,
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  type PermissionsString,
  RoleSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { SaveReminderUseCase } from "@/modules/reminders/application/usecases/SaveReminderUseCase.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { REMINDER_RULES } from "@/modules/reminders/domain/rules/ReminderRules.ts";
import {
  REMINDER_PRESETS,
  type ReminderPreset,
  ReminderSchedule,
} from "@/modules/reminders/domain/values/ReminderSchedule.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { getMissingChannelPermissions } from "@/shared/presenter/discord/lib/getMissingChannelPermissions.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class SaveReminderModal extends ModalHandler {
  static readonly NAME = "saveReminderModal";
  readonly name = SaveReminderModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(SaveReminderUseCase) private saveReminder: SaveReminderUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    reminder?: Reminder,
  ): ModalBuilder {
    const preset = reminder
      ? ReminderSchedule.findPreset(reminder.cronExpression)
      : null;
    const channelSelect = new ChannelSelectMenuBuilder()
      .setCustomId("channel")
      .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
      .setRequired(true);
    const roleSelect = new RoleSelectMenuBuilder()
      .setCustomId("role")
      .setMinValues(0)
      .setRequired(false);
    if (reminder) channelSelect.setDefaultChannels(reminder.channelDiscordId);
    if (reminder?.roleDiscordId)
      roleSelect.setDefaultRoles(reminder.roleDiscordId);
    const messageInput = new TextInputBuilder()
      .setCustomId("message")
      .setStyle(TextInputStyle.Paragraph)
      .setMaxLength(REMINDER_RULES.MAX_MESSAGE_LENGTH)
      .setRequired(true);
    const cronInput = new TextInputBuilder()
      .setCustomId("cron")
      .setStyle(TextInputStyle.Short)
      .setMaxLength(100)
      .setRequired(false);
    if (reminder) {
      messageInput.setValue(reminder.message);
      if (!preset) cronInput.setValue(reminder.cronExpression);
    }

    return new ModalBuilder()
      .setCustomId(CustomId.encode(SaveReminderModal.NAME, stateId).encoded)
      .setTitle(
        t.get(
          reminder
            ? "messages.remindersSettings.edit"
            : "messages.remindersSettings.add",
        ),
      )
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.remindersSettings.modal.channel"))
          .setChannelSelectMenuComponent(channelSelect),
        new LabelBuilder()
          .setLabel(t.get("messages.remindersSettings.modal.role"))
          .setRoleSelectMenuComponent(roleSelect),
        new LabelBuilder()
          .setLabel(t.get("messages.remindersSettings.modal.message"))
          .setTextInputComponent(messageInput),
        new LabelBuilder()
          .setLabel(t.get("messages.remindersSettings.modal.schedule"))
          .setStringSelectMenuComponent((select) =>
            select
              .setCustomId("schedule")
              .setMinValues(0)
              .setRequired(false)
              .addOptions(
                (Object.keys(REMINDER_PRESETS) as ReminderPreset[]).map(
                  (option) => ({
                    label: t.get(
                      `messages.remindersSettings.presets.${option}`,
                    ),
                    value: REMINDER_PRESETS[option],
                    default: option === preset,
                  }),
                ),
              ),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.remindersSettings.modal.cron"))
          .setDescription(
            t.get("messages.remindersSettings.modal.cronDescription"),
          )
          .setTextInputComponent(cronInput),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return SaveReminderModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageReminders;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const t = this.translator.forLocale(resolveLocale(i));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const channelId = i.fields.getSelectedChannels("channel", true).firstKey();
    if (!channelId) return errRes(AppError.validation("No channel selected"));
    const role = i.fields.getSelectedRoles("role")?.first();
    // The @everyone role has the same id as the server
    const roleId = role && role.id !== i.guildId ? role.id : null;

    const required: PermissionsString[] = ["ViewChannel", "SendMessages"];
    if (roleId && !i.guild.roles.cache.get(roleId)?.mentionable)
      required.push("MentionEveryone");
    const missing = await getMissingChannelPermissions(
      i.guild,
      channelId,
      required,
    );
    if (missing.length > 0) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "messages.settings.missingChannelPermissions",
        {
          channel: channelMention(channelId),
          permissions: missing.join(", "),
        },
      );
      return okRes(undefined);
    }

    const saved = await this.saveReminder.execute({
      guildId: i.guildId,
      reminderId: state.value.data.selectedId,
      channelId,
      roleId,
      message: i.fields.getTextInputValue("message"),
      cronExpression:
        i.fields.getTextInputValue("cron").trim() ||
        (i.fields.getStringSelectValues("schedule")[0] ?? ""),
    });
    if (saved.isErr()) return errRes(saved.error);
    if (saved.value.type !== "saved") {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        `messages.remindersSettings.${saved.value.type}`,
        {
          max: REMINDER_RULES.MAX_PER_GUILD,
        },
      );
      return okRes(undefined);
    }
    return this.panel.update(i, stateId, {
      selectedId: saved.value.reminder.id ?? null,
    });
  }
}
