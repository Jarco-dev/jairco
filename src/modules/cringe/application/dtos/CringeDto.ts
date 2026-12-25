import type { CringeMessage } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { CringeDirection } from "@/modules/cringe/domain/values/CringeDirection.ts";
import type { CringePeriod } from "@/modules/cringe/domain/values/CringePeriod.ts";

export interface AddCringeInput {
  guildId: string;
  givenByUserId: string;
  receivedByUserId: string;
  message: CringeMessage | null;
}

export type AddCringeOutput =
  | { type: "added"; count: number }
  | { type: "cooldown"; endsAt: Date }
  | { type: "cantAddToSelf" | "alreadyAdded" };

export interface GetCringeInput {
  guildId: string;
  cringeId: number;
}

export interface GetUserCringesInput {
  guildId: string;
  userId: string;
  direction: CringeDirection;
  page: number;
}

export interface ResetUserCringesInput {
  guildId: string;
  userId: string;
  direction: CringeDirection;
}

export interface GetCringeStatisticsInput {
  guildId: string;
}

export interface CringeStatistics {
  total: number;
  withMessage: number;
  withoutMessage: number;
  givers: number;
  receivers: number;
}

export interface GetCringeLeaderboardInput {
  guildId: string;
  direction: CringeDirection;
  period: CringePeriod;
  page: number;
}

export interface CringeLeaderboardEntry {
  userDiscordId: string;
  value: number;
}
