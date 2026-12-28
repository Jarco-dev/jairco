import { z } from "zod";
import { WORD_SNAKE_LEADERBOARD_TYPES } from "@/modules/wordSnake/domain/values/WordSnakeLeaderboardType.ts";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  view: z.enum(["statistics", "user", ...WORD_SNAKE_LEADERBOARD_TYPES]),
  userId: z.string().nullable(),
  page: z.number(),
});

export type WordSnakePanelData = z.infer<typeof schema>;

export const WordSnakePanelState = defineState<WordSnakePanelData>({
  name: "wordSnakePanel",
  schema,
  ttlSeconds: 60 * 60,
});
