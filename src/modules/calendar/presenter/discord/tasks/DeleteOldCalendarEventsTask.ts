import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { DeleteOldCalendarEventsUseCase } from "@/modules/calendar/application/usecases/DeleteOldCalendarEventsUseCase.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { TaskHandler } from "@/shared/presenter/discord/interfaces/handlers/TaskHandler.ts";

@injectable()
export class DeleteOldCalendarEventsTask extends TaskHandler {
  readonly name = "deleteOldCalendarEvents";
  readonly cronExpression = "0 0 * * *";
  constructor(
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DeleteOldCalendarEventsUseCase)
    private deleteOldEvents: DeleteOldCalendarEventsUseCase,
  ) {
    super();
  }

  async handle(): Promise<ResultType<void, AppError>> {
    const deleted = await this.deleteOldEvents.execute();
    if (deleted.isErr()) return errRes(deleted.error);
    this.logger.info(`[Calendar] Deleted ${deleted.value} old event(s)`);
    return okRes(undefined);
  }
}
