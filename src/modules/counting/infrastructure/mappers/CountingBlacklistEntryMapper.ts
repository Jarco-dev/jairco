import { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CountingBlacklistEntryMapper {
  static toDomain(
    entry: PrismaRow<"CountingBlacklistEntry"> & {
      User: { discordId: string };
      GivenBy: { discordId: string };
    },
  ): CountingBlacklistEntry {
    return CountingBlacklistEntry.unsafe({
      id: entry.id,
      userDiscordId: entry.User.discordId,
      givenByDiscordId: entry.GivenBy.discordId,
      reason: entry.reason,
      createdAt: entry.createdAt,
    });
  }
}
