import { ContainerModule } from "inversify";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import type { RemindersSettingsRepository } from "@/modules/reminders/application/interfaces/RemindersSettingsRepository.ts";
import { ClaimDueRemindersUseCase } from "@/modules/reminders/application/usecases/ClaimDueRemindersUseCase.ts";
import { DeleteReminderUseCase } from "@/modules/reminders/application/usecases/DeleteReminderUseCase.ts";
import { GetRemindersSettingsUseCase } from "@/modules/reminders/application/usecases/GetRemindersSettingsUseCase.ts";
import { GetRemindersUseCase } from "@/modules/reminders/application/usecases/GetRemindersUseCase.ts";
import { GetReminderUseCase } from "@/modules/reminders/application/usecases/GetReminderUseCase.ts";
import { SaveReminderUseCase } from "@/modules/reminders/application/usecases/SaveReminderUseCase.ts";
import { UpdateRemindersSettingsUseCase } from "@/modules/reminders/application/usecases/UpdateRemindersSettingsUseCase.ts";
import { PrismaReminderRepository } from "@/modules/reminders/infrastructure/repositories/PrismaReminderRepository.ts";
import { PrismaRemindersSettingsRepository } from "@/modules/reminders/infrastructure/repositories/PrismaRemindersSettingsRepository.ts";
import { SendRemindersTask } from "@/modules/reminders/presenter/discord/tasks/SendRemindersTask.ts";
import { ReminderDiTypes } from "@/modules/reminders/ReminderDiTypes.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";

export const ReminderModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<RemindersSettingsRepository>(
    ReminderDiTypes.RemindersSettingsRepository,
  ).to(PrismaRemindersSettingsRepository);
  bind<ReminderRepository>(ReminderDiTypes.ReminderRepository).to(
    PrismaReminderRepository,
  );

  // Use cases
  bind(GetRemindersSettingsUseCase).toSelf();
  bind(UpdateRemindersSettingsUseCase).toSelf();
  bind(GetRemindersUseCase).toSelf();
  bind(GetReminderUseCase).toSelf();
  bind(DeleteReminderUseCase).toSelf();
  bind(SaveReminderUseCase).toSelf();
  bind(ClaimDueRemindersUseCase).toSelf();

  // Tasks
  bind(DiscordDiTypes.Task).to(SendRemindersTask);
});
