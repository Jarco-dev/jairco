import { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CringeMapper {
  static toDomain(
    cringe: PrismaRow<"Cringe"> & {
      GivenBy: { discordId: string };
      ReceivedBy: { discordId: string };
    },
  ): Cringe {
    const { channelDiscordId, messageDiscordId, messageContent } = cringe;
    return Cringe.unsafe({
      id: cringe.id,
      givenByDiscordId: cringe.GivenBy.discordId,
      receivedByDiscordId: cringe.ReceivedBy.discordId,
      message:
        channelDiscordId && messageDiscordId
          ? {
              channelDiscordId,
              messageDiscordId,
              content: messageContent ?? "",
            }
          : null,
      createdAt: cringe.createdAt,
    });
  }
}
