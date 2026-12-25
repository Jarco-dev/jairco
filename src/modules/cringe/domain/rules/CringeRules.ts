import type { CringePeriod } from "@/modules/cringe/domain/values/CringePeriod.ts";

export const CRINGE_RULES = {
  COOLDOWN_SECONDS: 10 * 60,
  /** How far back each leaderboard period goes, null for no limit. */
  PERIOD_DAYS: { month: 30, year: 365, allTime: null } satisfies Record<
    CringePeriod,
    number | null
  >,
};
