import { ContainerModule } from "inversify";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import type { CalendarSettingsRepository } from "@/modules/calendar/application/interfaces/CalendarSettingsRepository.ts";
import {
  CalendarEventsCreated,
  CalendarEventsDeleted,
} from "@/modules/calendar/application/metrics/CalendarMetrics.ts";
import { AddCalendarEventUseCase } from "@/modules/calendar/application/usecases/AddCalendarEventUseCase.ts";
import { DeleteOldCalendarEventsUseCase } from "@/modules/calendar/application/usecases/DeleteOldCalendarEventsUseCase.ts";
import { GetCalendarEventsUseCase } from "@/modules/calendar/application/usecases/GetCalendarEventsUseCase.ts";
import { GetCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/GetCalendarSettingsUseCase.ts";
import { RemoveCalendarEventUseCase } from "@/modules/calendar/application/usecases/RemoveCalendarEventUseCase.ts";
import { UpdateCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/UpdateCalendarSettingsUseCase.ts";
import { CalendarDiTypes } from "@/modules/calendar/CalendarDiTypes.ts";
import { PrismaCalendarEventRepository } from "@/modules/calendar/infrastructure/repositories/PrismaCalendarEventRepository.ts";
import { PrismaCalendarSettingsRepository } from "@/modules/calendar/infrastructure/repositories/PrismaCalendarSettingsRepository.ts";
import { OpenCalendarCommand } from "@/modules/calendar/presenter/discord/commands/OpenCalendarCommand.ts";
import { AddCalendarEventButton } from "@/modules/calendar/presenter/discord/components/AddCalendarEventButton.ts";
import { AddCalendarEventModal } from "@/modules/calendar/presenter/discord/components/AddCalendarEventModal.ts";
import { CalendarNextPageButton } from "@/modules/calendar/presenter/discord/components/CalendarNextPageButton.ts";
import { CalendarPageSelectButton } from "@/modules/calendar/presenter/discord/components/CalendarPageSelectButton.ts";
import { CalendarPageSelectModal } from "@/modules/calendar/presenter/discord/components/CalendarPageSelectModal.ts";
import { CalendarPreviousPageButton } from "@/modules/calendar/presenter/discord/components/CalendarPreviousPageButton.ts";
import { RemoveCalendarEventSelect } from "@/modules/calendar/presenter/discord/components/RemoveCalendarEventSelect.ts";
import { ToggleOldCalendarEventsButton } from "@/modules/calendar/presenter/discord/components/ToggleOldCalendarEventsButton.ts";
import { CalendarPanelService } from "@/modules/calendar/presenter/discord/services/CalendarPanelService.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import { DeleteOldCalendarEventsTask } from "@/modules/calendar/presenter/discord/tasks/DeleteOldCalendarEventsTask.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { recordResult } from "@/shared/application/metrics/recordResult.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const CalendarModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<CalendarSettingsRepository>(
    CalendarDiTypes.CalendarSettingsRepository,
  ).to(PrismaCalendarSettingsRepository);
  bind<CalendarEventRepository>(CalendarDiTypes.CalendarEventRepository).to(
    PrismaCalendarEventRepository,
  );

  // Services
  bind<Panel<CalendarPanelData>>(CalendarDiTypes.CalendarPanel).to(
    CalendarPanelService,
  );

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(CalendarEventsCreated);
  bind(SharedDiTypes.Metric).toConstantValue(CalendarEventsDeleted);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "calendar",
        context.get<CalendarSettingsRepository>(
          CalendarDiTypes.CalendarSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetCalendarSettingsUseCase).toSelf();
  bind(UpdateCalendarSettingsUseCase).toSelf();
  bind(GetCalendarEventsUseCase).toSelf();
  bind(AddCalendarEventUseCase)
    .toSelf()
    .onActivation(
      recordResult((_, metrics) =>
        metrics.increment(CalendarEventsCreated, {}),
      ),
    );
  bind(RemoveCalendarEventUseCase)
    .toSelf()
    .onActivation(
      recordResult((_, metrics) =>
        metrics.increment(CalendarEventsDeleted, { reason: "manual" }),
      ),
    );
  bind(DeleteOldCalendarEventsUseCase)
    .toSelf()
    .onActivation(
      recordResult((count, metrics) =>
        metrics.increment(CalendarEventsDeleted, { reason: "expired" }, count),
      ),
    );

  // Commands
  bind(DiscordDiTypes.Command).to(OpenCalendarCommand);

  // Tasks
  bind(DiscordDiTypes.Task).to(DeleteOldCalendarEventsTask);

  // Components
  bind(AddCalendarEventButton).toSelf();
  bind(DiscordDiTypes.Component).toService(AddCalendarEventButton);
  bind(AddCalendarEventModal).toSelf();
  bind(DiscordDiTypes.Component).toService(AddCalendarEventModal);
  bind(CalendarNextPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CalendarNextPageButton);
  bind(CalendarPageSelectButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CalendarPageSelectButton);
  bind(CalendarPageSelectModal).toSelf();
  bind(DiscordDiTypes.Component).toService(CalendarPageSelectModal);
  bind(CalendarPreviousPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CalendarPreviousPageButton);
  bind(RemoveCalendarEventSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(RemoveCalendarEventSelect);
  bind(ToggleOldCalendarEventsButton).toSelf();
  bind(DiscordDiTypes.Component).toService(ToggleOldCalendarEventsButton);
});
