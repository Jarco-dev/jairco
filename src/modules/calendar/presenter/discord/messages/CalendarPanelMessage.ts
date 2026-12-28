import type { MessageActionRowComponentBuilder } from "discord.js";
import { ActionRowBuilder } from "discord.js";
import type { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import { AddCalendarEventButton } from "@/modules/calendar/presenter/discord/components/AddCalendarEventButton.ts";
import { CalendarNextPageButton } from "@/modules/calendar/presenter/discord/components/CalendarNextPageButton.ts";
import { CalendarPageSelectButton } from "@/modules/calendar/presenter/discord/components/CalendarPageSelectButton.ts";
import { CalendarPreviousPageButton } from "@/modules/calendar/presenter/discord/components/CalendarPreviousPageButton.ts";
import { RemoveCalendarEventSelect } from "@/modules/calendar/presenter/discord/components/RemoveCalendarEventSelect.ts";
import { ToggleOldCalendarEventsButton } from "@/modules/calendar/presenter/discord/components/ToggleOldCalendarEventsButton.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

export class CalendarPanelMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<CalendarPanelData>,
    private readonly events: Page<CalendarEvent>,
    private readonly permissions: { canAdd: boolean; canRemove: boolean },
  ) {}

  build(): MessageResponse {
    const { t, events, permissions } = this;
    const { id, data } = this.state;
    const rows: ActionRowBuilder<MessageActionRowComponentBuilder>[] = [];

    if (events.pageCount > 1) {
      rows.push(
        PageButton.buildRow(
          {
            previous: CalendarPreviousPageButton.NAME,
            select: CalendarPageSelectButton.NAME,
            next: CalendarNextPageButton.NAME,
          },
          id,
          events.page,
          events.pageCount,
        ),
      );
    }
    if (permissions.canRemove && events.items.length > 0) {
      rows.push(
        new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
          RemoveCalendarEventSelect.build(t, id, events.items),
        ),
      );
    }
    const buttons = [
      ToggleOldCalendarEventsButton.build(t, id, data.includeOld),
    ];
    if (permissions.canAdd)
      buttons.unshift(AddCalendarEventButton.build(t, id));
    rows.push(
      new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
        buttons,
      ),
    );

    const body = events.items.map((event) =>
      t.get("messages.calendar.event", {
        id: event.id ?? 0,
        date: event.date,
        description: event.description,
        organisers: event.organisers,
        endDate:
          event.endDate?.toLocaleDateString("nl-NL", { timeZone: "UTC" }) ??
          "-",
      }),
    );
    return new PanelMessage({
      title: `📅 ${t.get("messages.calendar.title")}`,
      body: body.join("\n") || t.get("messages.calendar.empty"),
      rows,
    }).build();
  }
}
