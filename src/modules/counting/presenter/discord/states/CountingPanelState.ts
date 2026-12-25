import { z } from "zod";
import { COUNTING_LEADERBOARD_TYPES } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  view: z.enum(["statistics", "user", ...COUNTING_LEADERBOARD_TYPES]),
  userId: z.string().nullable(),
  page: z.number(),
});

export type CountingPanelData = z.infer<typeof schema>;

export const CountingPanelState = defineState<CountingPanelData>({
  name: "countingPanel",
  schema,
  ttlSeconds: 60 * 60,
});
