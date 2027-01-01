import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  channelId: z.string(),
  /** Not applied to the channel until it's saved. */
  userLimit: z.number(),
});

export type VoiceLimitPanelData = z.infer<typeof schema>;

export const VoiceLimitPanelState = defineState<VoiceLimitPanelData>({
  name: "voiceLimitPanel",
  schema,
  ttlSeconds: 10 * 60,
});
