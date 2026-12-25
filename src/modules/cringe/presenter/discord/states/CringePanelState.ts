import { z } from "zod";
import { CRINGE_DIRECTIONS } from "@/modules/cringe/domain/values/CringeDirection.ts";
import { CRINGE_PERIODS } from "@/modules/cringe/domain/values/CringePeriod.ts";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  view: z.enum(["statistics", "user", ...CRINGE_DIRECTIONS]),
  /** The period leaderboards count. */
  period: z.enum(CRINGE_PERIODS),
  page: z.number(),
  userId: z.string().nullable(),
  direction: z.enum(CRINGE_DIRECTIONS),
  cringeId: z.number().nullable(),
  confirming: z.enum(["delete", "reset"]).nullable(),
});

export type CringePanelData = z.infer<typeof schema>;

export const CringePanelState = defineState<CringePanelData>({
  name: "cringePanel",
  schema,
  ttlSeconds: 60 * 60,
});
