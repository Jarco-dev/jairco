import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type {
  SaveReminderInput,
  SaveReminderOutput,
} from "@/modules/reminders/application/dtos/ReminderDto.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { REMINDER_RULES } from "@/modules/reminders/domain/rules/ReminderRules.ts";
import { ReminderSchedule } from "@/modules/reminders/domain/values/ReminderSchedule.ts";
import type { CronSchedule } from "@/shared/application/interfaces/CronSchedule.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class SaveReminderUseCase
  implements UseCase<SaveReminderInput, SaveReminderOutput>
{
  constructor(
    @inject(DiTypes.reminders.ReminderRepository)
    private reminders: ReminderRepository,
    @inject(DiTypes.shared.CronSchedule) private cron: CronSchedule,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: SaveReminderInput,
  ): Promise<ResultType<SaveReminderOutput, AppError>> {
    const schedule = ReminderSchedule.create(input.cronExpression);
    if (schedule.isErr()) return okRes({ type: "invalidSchedule" });
    const nextRun = this.cron.getNextRun(schedule.value.expression);
    if (nextRun.isErr()) return okRes({ type: "invalidSchedule" });

    const existing = await this.reminders.findAllByGuild(input.guildId);
    if (existing.isErr()) return errRes(existing.error);
    const current = existing.value.find(
      (reminder) => reminder.id === input.reminderId,
    );
    if (input.reminderId !== null && !current)
      return errRes(AppError.notFound("Reminder no longer exists"));
    if (!current && existing.value.length >= REMINDER_RULES.MAX_PER_GUILD)
      return okRes({ type: "limitReached" });

    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);
    const reminder = Reminder.create({
      ...(current?.id ? { id: current.id } : {}),
      guildId: guildId.value,
      channelDiscordId: input.channelId,
      roleDiscordId: input.roleId,
      message: input.message.trim(),
      cronExpression: schedule.value.expression,
      nextRunAt: nextRun.value,
      createdAt: current?.createdAt ?? now,
      updatedAt: now,
    });
    if (reminder.isErr()) return errRes(reminder.error);

    const saved = await this.reminders.save(reminder.value);
    if (saved.isErr()) return errRes(saved.error);
    return okRes({ type: "saved", reminder: saved.value });
  }
}
