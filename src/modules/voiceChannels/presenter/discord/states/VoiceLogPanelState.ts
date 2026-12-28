import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  channelId: z.string(),
  /** How many lines there were when it was opened, so new ones don't move lines to other pages. */
  lineCount: z.number(),
  /** In milliseconds. */
  openedAt: z.number(),
  page: z.number(),
});

export type VoiceLogPanelData = z.infer<typeof schema>;

export const VoiceLogPanelState = defineState<VoiceLogPanelData>({
  name: "voiceLogPanel",
  schema,
  ttlSeconds: 10 * 60,
});
