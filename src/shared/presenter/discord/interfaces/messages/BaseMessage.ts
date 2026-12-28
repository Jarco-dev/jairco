import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import type { ReplyResponse } from "@/shared/presenter/discord/interfaces/messages/ReplyResponse.ts";
import type { UpdateResponse } from "@/shared/presenter/discord/interfaces/messages/UpdateResponse.ts";

export abstract class BaseMessage {
  abstract build(): MessageResponse | ReplyResponse | UpdateResponse;
}
