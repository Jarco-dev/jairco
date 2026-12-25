import { userMention } from "discord.js";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppPermissionString } from "@/shared/kernel/values/AppPermissionBitField.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class GroupMemberMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly userId: string,
    private readonly groupNames: string[],
    private readonly permissions: AppPermissionString[],
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const none = t.get("messages.groupsSettings.none");
    return new SettingsPageMessage(t, stateId, {
      title: `👥 ${t.get("messages.groupsSettings.title")}`,
      description: t.get("messages.groupsSettings.member", {
        user: userMention(this.userId),
        groups: this.groupNames.join(", ") || none,
        permissions:
          this.permissions
            .map((permission) => t.get(`permissions.${permission}`))
            .join(", ") || none,
      }),
    }).build();
  }
}
