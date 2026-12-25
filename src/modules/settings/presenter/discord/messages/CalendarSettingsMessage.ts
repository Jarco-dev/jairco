import type { CalendarSettings } from "@/modules/calendar/domain/entities/CalendarSettings.ts";
import { ToggleCalendarAutoDeleteButton } from "@/modules/settings/presenter/discord/components/calendar/ToggleCalendarAutoDeleteButton.ts";
import { ToggleCalendarButton } from "@/modules/settings/presenter/discord/components/calendar/ToggleCalendarButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class CalendarSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: CalendarSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings } = this;
    const autoDelete = t.get(
      settings.autoDelete
        ? "messages.settings.enabled"
        : "messages.settings.disabled",
    );
    return new SettingsPageMessage(t, stateId, {
      title: `📅 ${t.get("messages.calendarSettings.title")}`,
      description: t.get("messages.calendarSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: true,
        button: ToggleCalendarButton.build(t, stateId, settings.enabled),
      },
      toggles: [
        {
          text: `**${t.get("messages.calendarSettings.autoDelete")}**\n${autoDelete}`,
          button: ToggleCalendarAutoDeleteButton.build(
            t,
            stateId,
            settings.autoDelete,
          ),
        },
      ],
    }).build();
  }
}
