import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class ReminderMapper {
  static toDomain(reminder: PrismaRow<"Reminder">): Reminder {
    return Reminder.unsafe({
      ...reminder,
      guildId: GuildId.unsafe(reminder.guildId),
    });
  }
}
