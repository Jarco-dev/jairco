import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({ lines: z.array(z.string()) });

/** All log lines, uses the channel as id. Deleted together with the channel. */
export const VoiceLogState = defineState<z.infer<typeof schema>>({
  name: "voiceLog",
  schema,
  // Only for when deleting them failed
  ttlSeconds: 30 * 24 * 60 * 60,
});
