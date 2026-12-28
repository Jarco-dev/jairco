import { z } from "zod";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({ renamedAt: z.array(z.number()) });

/** Uses the channel as id, to stay within Discord's limit for renaming. */
export const VoiceRenameState = defineState<z.infer<typeof schema>>({
  name: "voiceRename",
  schema,
  ttlSeconds: VOICE_CHANNEL_RULES.RENAME_WINDOW_SECONDS,
});
