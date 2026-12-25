import type { MessageFlags } from "discord.js";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export type UpdateResponse = Omit<MessageResponse, "flags"> & {
  flags?: (MessageFlags.IsComponentsV2 | MessageFlags.SuppressEmbeds)[];
};
