import type { CountOutcome } from "@/modules/counting/domain/entities/CountingGame.ts";

export interface SubmitCountInput {
  guildId: string;
  channelId: string;
  userId: string;
  content: string;
}

export type SubmitCountOutput =
  CountOutcome | { type: "ignored" } | { type: "rejected" };
