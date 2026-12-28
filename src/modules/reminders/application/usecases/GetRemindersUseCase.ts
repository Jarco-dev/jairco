import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetRemindersInput } from "@/modules/reminders/application/dtos/ReminderDto.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetRemindersUseCase
  implements UseCase<GetRemindersInput, Reminder[]>
{
  constructor(
    @inject(DiTypes.reminders.ReminderRepository)
    private reminders: ReminderRepository,
  ) {}

  async execute(
    input: GetRemindersInput,
  ): Promise<ResultType<Reminder[], AppError>> {
    return this.reminders.findAllByGuild(input.guildId);
  }
}
