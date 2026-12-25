import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";
import { SUPPORTED_LOCALES } from "@/shared/application/translation/locales.ts";

const schema = z.object({
  channelId: z.string(),
  userId: z.string(),
  /** To answer the user where they made the request. */
  reply: z.object({
    applicationId: z.string(),
    token: z.string(),
    locale: z.enum(SUPPORTED_LOCALES),
  }),
});

export type VoiceJoinRequestData = z.infer<typeof schema>;

export const VoiceJoinRequestState = defineState<VoiceJoinRequestData>({
  name: "voiceJoinRequest",
  schema,
  // Has to stay below 15 minutes, because after that the user can't be answered anymore
  ttlSeconds: 10 * 60,
});

export const getJoinRequestId = (channelId: string, userId: string): string =>
  `${channelId}-${userId}`;
