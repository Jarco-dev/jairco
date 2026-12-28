import type { UserId } from "@/modules/users/domain/values/UserId.ts";

export interface VoiceUser {
  id: UserId;
  discordId: string;
}
