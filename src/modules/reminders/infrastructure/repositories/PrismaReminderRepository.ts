import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { ReminderMapper } from "@/modules/reminders/infrastructure/mappers/ReminderMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaReminderRepository implements ReminderRepository {
  private repo: PrismaRepository<"Reminder">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Reminder");
  }

  async save(reminder: Reminder): Promise<ResultType<Reminder, AppError>> {
    const data = {
      guildId: reminder.guildId.value,
      channelDiscordId: reminder.channelDiscordId,
      roleDiscordId: reminder.roleDiscordId,
      message: reminder.message,
      cronExpression: reminder.cronExpression,
      nextRunAt: reminder.nextRunAt,
      createdAt: reminder.createdAt,
      updatedAt: reminder.updatedAt,
    };
    try {
      const dbReminder = reminder.id
        ? await this.repo.where({ id: reminder.id }).updateFirst(data)
        : await this.repo.create(data);
      if (!dbReminder) throw new Error("Record to update not found");
      return okRes(ReminderMapper.toDomain(dbReminder));
    } catch (error) {
      this.logger.error("Failed to save reminder", {
        error,
        id: reminder.id,
        data,
      });
      return errRes(AppError.internal("Failed to save reminder"));
    }
  }

  async findAllByGuild(
    guildDiscordId: string,
  ): Promise<ResultType<Reminder[], AppError>> {
    try {
      const reminders = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .orderBy((reminder) => reminder.id.asc())
        .all();
      return okRes(reminders.map(ReminderMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find reminders", { error, guildDiscordId });
      return errRes(AppError.internal("Failed to find reminders"));
    }
  }

  async findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<Reminder | null, AppError>> {
    try {
      const reminder = await this.repo
        .where({ id })
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(reminder ? ReminderMapper.toDomain(reminder) : null);
    } catch (error) {
      this.logger.error("Failed to find reminder", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(AppError.internal("Failed to find reminder"));
    }
  }

  async deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.repo
        .where({ id })
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .deleteAndCount();
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete reminder", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(AppError.internal("Failed to delete reminder"));
    }
  }

  async findAllDue(now: Date): Promise<ResultType<Reminder[], AppError>> {
    try {
      const reminders = await this.repo
        .where((reminder) => reminder.nextRunAt.lte(now))
        .where((reminder) =>
          reminder.Guild.some((guild) =>
            guild.RemindersSettings.some({ enabled: true }),
          ),
        )
        .all();
      return okRes(reminders.map(ReminderMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find due reminders", { error, now });
      return errRes(AppError.internal("Failed to find due reminders"));
    }
  }

  async claim(
    reminder: Reminder,
    nextRunAt: Date,
  ): Promise<ResultType<boolean, AppError>> {
    if (!reminder.id) return okRes(false);
    try {
      const count = await this.repo
        .where({ id: reminder.id, nextRunAt: reminder.nextRunAt })
        .updateAndCount({ nextRunAt });
      return okRes(count > 0);
    } catch (error) {
      this.logger.error("Failed to claim reminder", {
        error,
        id: reminder.id,
        nextRunAt,
      });
      return errRes(AppError.internal("Failed to claim reminder"));
    }
  }

  async countAll(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count reminders", { error });
      return errRes(AppError.internal("Failed to count reminders"));
    }
  }
}
