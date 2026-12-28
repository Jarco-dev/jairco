import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetReminderInput } from "@/modules/reminders/application/dtos/ReminderDto.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class DeleteReminderUseCase implements UseCase<GetReminderInput, void> {
  constructor(
    @inject(DiTypes.reminders.ReminderRepository)
    private reminders: ReminderRepository,
  ) {}

  async execute(input: GetReminderInput): Promise<ResultType<void, AppError>> {
    return this.reminders.deleteById(input.guildId, input.reminderId);
  }
}
