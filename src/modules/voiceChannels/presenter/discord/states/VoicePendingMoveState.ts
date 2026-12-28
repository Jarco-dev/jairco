import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({ channelId: z.string() });

/** Someone who is moved to a channel as soon as they join any voice channel. */
export const VoicePendingMoveState = defineState<z.infer<typeof schema>>({
  name: "voicePendingMove",
  schema,
  ttlSeconds: 5 * 60,
});

export const getPendingMoveId = (guildId: string, userId: string): string =>
  `${guildId}-${userId}`;
