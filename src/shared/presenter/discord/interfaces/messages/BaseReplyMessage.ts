import type { ReplyResponse } from "@/shared/presenter/discord/interfaces/messages/ReplyResponse.ts";

export interface BaseReplyMessage {
  build(): ReplyResponse;
}
