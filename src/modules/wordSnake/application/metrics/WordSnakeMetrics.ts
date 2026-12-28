import type { SubmitWordOutput } from "@/modules/wordSnake/application/dtos/SubmitWordDto.ts";
import {
  defineCounter,
  defineGauge,
  defineHistogram,
} from "@/shared/application/interfaces/Metrics.ts";

export const WordSnakeSubmissions = defineCounter<{
  outcome: Exclude<SubmitWordOutput["type"], "ignored">;
}>({
  name: "jairco_word_snake_submissions_total",
  help: "Messages in word snake channels",
  labels: {
    outcome: [
      "correct",
      "incorrect",
      "rejected",
      "duplicate",
      "invalidFirst",
      "unavailable",
    ],
  },
});

export const WordCheckDuration = defineHistogram<{
  outcome: "valid" | "invalid" | "error";
}>({
  name: "jairco_word_snake_check_duration_seconds",
  help: "Time woordenlijst.org took to check a word",
  labels: { outcome: ["valid", "invalid", "error"] },
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

export const WordSnakeCurrentStreak = defineGauge({
  name: "jairco_word_snake_current_streak",
  help: "Words in the current snake, of the server with the longest one",
  labels: {},
});
