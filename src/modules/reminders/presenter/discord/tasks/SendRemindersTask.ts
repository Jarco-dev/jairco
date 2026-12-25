import type { Client } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { ClaimDueRemindersUseCase } from "@/modules/reminders/application/usecases/ClaimDueRemindersUseCase.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { ReminderMessage } from "@/modules/reminders/presenter/discord/messages/ReminderMessage.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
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
    @inject(ClaimDueRemindersUseCase)
    private claimDueReminders: ClaimDueRemindersUseCase,
  ) {
    super();
  }

  async handle(): Promise<ResultType<void, AppError>> {
    const reminders = await this.claimDueReminders.execute();
    if (reminders.isErr()) return errRes(reminders.error);
    await Promise.all(reminders.value.map((reminder) => this.send(reminder)));
    return okRes(undefined);
  }

  private async send(reminder: Reminder): Promise<void> {
    try {
      const channel = await this.client.channels.fetch(
        reminder.channelDiscordId,
      );
      if (channel?.isSendable())
        await channel.send(new ReminderMessage(reminder).build());
    } catch (error) {
      this.logger.warn("[Reminders] Failed to send reminder", {
        error,
        id: reminder.id,
      });
    }
  }
}
