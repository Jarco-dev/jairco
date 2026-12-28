import { or } from "@prisma/orm-postgres/orm-client";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import type { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import { CalendarEventMapper } from "@/modules/calendar/infrastructure/mappers/CalendarEventMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const PAGE_SIZE = 5;

@injectable()
export class PrismaCalendarEventRepository implements CalendarEventRepository {
  private repo: PrismaRepository<"CalendarEvent">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CalendarEvent");
  }

  async create(event: CalendarEvent): Promise<ResultType<void, AppError>> {
    const data = {
      guildId: event.guildId.value,
      date: event.date,
      description: event.description,
      organisers: event.organisers,
      endDate: event.endDate && CalendarEventMapper.toDbDate(event.endDate),
      createdAt: event.createdAt,
    };
    try {
      await this.repo.create(data);
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to create calendar event", { error, data });
      return errRes(AppError.internal("Failed to create calendar event"));
    }
  }

  async findPage(
    guildDiscordId: string,
    endsFrom: Date | null,
    page: number,
  ): Promise<ResultType<Page<CalendarEvent>, AppError>> {
    const upcoming = this.repo
      .where((event) => event.Guild.some({ discordId: guildDiscordId }))
      .with(
        (query) =>
          endsFrom &&
          query.where((event) =>
            or(
              event.endDate.isNull(),
              event.endDate.gte(CalendarEventMapper.toDbDate(endsFrom)),
            ),
          ),
      );
    try {
      const { total } = await upcoming.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      const { skip, take, ...pagination } = paginate(page, total, PAGE_SIZE);
      const events = await upcoming
        .orderBy([
          (event) => event.endDate.asc({ nulls: "last" }),
          (event) => event.id.asc(),
        ])
        .offset(skip)
        .limit(take)
        .all();
      return okRes({
        items: events.map(CalendarEventMapper.toDomain),
        total,
        ...pagination,
      });
    } catch (error) {
      this.logger.error("Failed to find calendar events", {
        error,
        guildDiscordId,
        page,
      });
      return errRes(AppError.internal("Failed to find calendar events"));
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
      this.logger.error("Failed to delete calendar event", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(AppError.internal("Failed to delete calendar event"));
    }
  }

  async deleteOld(endedBefore: Date): Promise<ResultType<number, AppError>> {
    try {
      const count = await this.repo
        .where((event) =>
          event.endDate.lt(CalendarEventMapper.toDbDate(endedBefore)),
        )
        .where((event) =>
          event.Guild.some((guild) =>
            guild.CalendarSettings.some({ autoDelete: true }),
          ),
        )
        .deleteAndCount();
      return okRes(count);
    } catch (error) {
      this.logger.error("Failed to delete old calendar events", {
        error,
        endedBefore,
      });
      return errRes(AppError.internal("Failed to delete old calendar events"));
    }
  }
}
