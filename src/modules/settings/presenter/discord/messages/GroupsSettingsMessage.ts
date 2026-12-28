import type { MessageActionRowComponentBuilder } from "discord.js";
import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import { MAX_GROUPS_PER_GUILD } from "@/modules/groups/domain/rules/GroupNameRules.ts";
import { CreateGroupButton } from "@/modules/settings/presenter/discord/components/groups/CreateGroupButton.ts";
import { GroupMemberSelect } from "@/modules/settings/presenter/discord/components/groups/GroupMemberSelect.ts";
import { GroupSelect } from "@/modules/settings/presenter/discord/components/groups/GroupSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class GroupsSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly groups: Group[],
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { groups } = this;
    const rows: MessageActionRowComponentBuilder[][] = [
      [GroupMemberSelect.build(t, stateId)],
      [
        CreateGroupButton.build(t, stateId).setDisabled(
          groups.length >= MAX_GROUPS_PER_GUILD,
        ),
      ],
    ];
    if (groups.length > 0)
      rows.unshift([GroupSelect.build(t, stateId, groups)]);

    return new SettingsPageMessage(t, stateId, {
      title: `👥 ${t.get("messages.groupsSettings.title")}`,
      description: t.get("messages.groupsSettings.description"),
      rows,
    }).build();
  }
}
