import type { Client } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { RemindersSent } from "@/modules/reminders/application/metrics/ReminderMetrics.ts";
import { ClaimDueRemindersUseCase } from "@/modules/reminders/application/usecases/ClaimDueRemindersUseCase.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { ReminderMessage } from "@/modules/reminders/presenter/discord/messages/ReminderMessage.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { TaskHandler } from "@/shared/presenter/discord/interfaces/handlers/TaskHandler.ts";

@injectable()
export class SendRemindersTask extends TaskHandler {
  readonly name = "sendReminders";
  readonly cronExpression = "* * * * *";
  constructor(
    @inject(DiTypes.discord.Client) private client: Client<true>,
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @inject(ClaimDueRemindersUseCase)
    private claimDueReminders: ClaimDueRemindersUseCase,
  ) {
    super();
  }

  async handle(): Promise<ResultType<void, AppError>> {
    const reminders = await this.claimDueReminders.execute();
    if (reminders.isErr()) return errRes(reminders.error);
    await Promise.all(
      reminders.value.map(async (reminder) => {
        const isSent = await this.send(reminder);
        this.metrics.increment(RemindersSent, {
          outcome: isSent ? "sent" : "failed",
        });
      }),
    );
    return okRes(undefined);
  }

  private async send(reminder: Reminder): Promise<boolean> {
    try {
      const channel = await this.client.channels.fetch(
        reminder.channelDiscordId,
      );
      if (!channel?.isSendable()) return false;
      await channel.send(new ReminderMessage(reminder).build());
      return true;
    } catch (error) {
      this.logger.warn("[Reminders] Failed to send reminder", {
        error,
        id: reminder.id,
      });
      return false;
    }
  }
}
