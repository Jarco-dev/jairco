import type {
  CringeLeaderboardEntry,
  CringeStatistics,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type {
  Cringe,
  CringeMessage,
} from "@/modules/cringe/domain/entities/Cringe.ts";
import type { CringeDirection } from "@/modules/cringe/domain/values/CringeDirection.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface NewCringe {
  guildId: GuildId;
  givenById: UserId;
  receivedById: UserId;
  message: CringeMessage | null;
  createdAt: Date;
}

export interface CringeRepository {
  create(cringe: NewCringe): Promise<ResultType<void, AppError>>;
  existsForMessage(
    messageDiscordId: string,
  ): Promise<ResultType<boolean, AppError>>;
  findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<Cringe | null, AppError>>;
  deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>>;
  countByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
  ): Promise<ResultType<number, AppError>>;
  findPageByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
    page: number,
  ): Promise<ResultType<Page<Cringe>, AppError>>;
  deleteAllByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
  ): Promise<ResultType<void, AppError>>;
  getStatistics(
    guildDiscordId: string,
  ): Promise<ResultType<CringeStatistics, AppError>>;
  getLeaderboard(
    guildDiscordId: string,
    direction: CringeDirection,
    since: Date | null,
    page: number,
  ): Promise<ResultType<Page<CringeLeaderboardEntry>, AppError>>;
}
