import type { MessageActionRowComponentBuilder } from "discord.js";
import { roleMention, userMention } from "discord.js";
import type { GetGroupOutput } from "@/modules/groups/application/dtos/GroupDto.ts";
import { ADMIN_PERMISSIONS } from "@/modules/groups/domain/rules/GroupPermissionRules.ts";
import { ConfirmDeleteGroupButton } from "@/modules/settings/presenter/discord/components/groups/ConfirmDeleteGroupButton.ts";
import { DeleteGroupButton } from "@/modules/settings/presenter/discord/components/groups/DeleteGroupButton.ts";
import { GroupNextPageButton } from "@/modules/settings/presenter/discord/components/groups/GroupNextPageButton.ts";
import { GroupPageSelectButton } from "@/modules/settings/presenter/discord/components/groups/GroupPageSelectButton.ts";
import { GroupPermissionsSelect } from "@/modules/settings/presenter/discord/components/groups/GroupPermissionsSelect.ts";
import { GroupPermissionsTabButton } from "@/modules/settings/presenter/discord/components/groups/GroupPermissionsTabButton.ts";
import { GroupPreviousPageButton } from "@/modules/settings/presenter/discord/components/groups/GroupPreviousPageButton.ts";
import { GroupRolesSelect } from "@/modules/settings/presenter/discord/components/groups/GroupRolesSelect.ts";
import { GroupRolesTabButton } from "@/modules/settings/presenter/discord/components/groups/GroupRolesTabButton.ts";
import { GroupUsersSelect } from "@/modules/settings/presenter/discord/components/groups/GroupUsersSelect.ts";
import { GroupUsersTabButton } from "@/modules/settings/presenter/discord/components/groups/GroupUsersTabButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

const MAX_LISTED = 20;

export class GroupSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<SettingsPanelData>,
    private readonly details: GetGroupOutput,
    private readonly shown: Page<string>,
  ) {}

  build(): MessageResponse {
    const { t, details } = this;
    const { id, data } = this.state;
    const permissions = details.group.permissions.toArray();
    const title = `👥 ${details.group.name.value}`;

    const summary = t.get("messages.groupsSettings.summary", {
      roles: this.list(details.roleDiscordIds.map(roleMention)),
      users: this.list(details.userDiscordIds.map(userMention)),
      permissions: this.list(
        permissions.map((permission) => t.get(`permissions.${permission}`)),
      ),
    });

    if (!details.canManage) {
      return new SettingsPageMessage(t, id, {
        title,
        description: summary,
        texts: [`🔒 ${t.get("messages.groupsSettings.tooPowerful")}`],
      }).build();
    }
    if (data.isDeleting) {
      return new SettingsPageMessage(t, id, {
        title,
        description: t.get("messages.groupsSettings.confirmDelete"),
        rows: [[ConfirmDeleteGroupButton.build(t, id)]],
      }).build();
    }

    const rows: MessageActionRowComponentBuilder[][] = [
      [
        GroupRolesTabButton.build(t, id, data.groupTab === "roles"),
        GroupUsersTabButton.build(t, id, data.groupTab === "users"),
        GroupPermissionsTabButton.build(t, id, data.groupTab === "permissions"),
      ],
    ];
    if (data.groupTab === "roles")
      rows.push([GroupRolesSelect.build(t, id, this.shown.items)]);
    if (data.groupTab === "users")
      rows.push([GroupUsersSelect.build(t, id, this.shown.items)]);
    if (data.groupTab === "permissions") {
      const { grantable } = details;
      if (grantable.length > 0)
        rows.push([
          GroupPermissionsSelect.build(t, id, grantable, permissions),
        ]);
    } else if (this.shown.pageCount > 1) {
      rows.push(
        PageButton.buildRow(
          {
            previous: GroupPreviousPageButton.NAME,
            select: GroupPageSelectButton.NAME,
            next: GroupNextPageButton.NAME,
          },
          id,
          this.shown.page,
          this.shown.pageCount,
        ).components,
      );
    }
    rows.push([DeleteGroupButton.build(t, id)]);

    return new SettingsPageMessage(t, id, {
      title,
      description: summary,
      texts: this.getTexts(),
      rows,
    }).build();
  }

  private getTexts(): string[] {
    const { t, details } = this;
    const adminOnly = ADMIN_PERMISSIONS.filter(
      (permission) => !details.grantable.includes(permission),
    );
    if (this.state.data.groupTab !== "permissions" || adminOnly.length === 0)
      return [];
    return [
      `🔒 ${t.get("messages.groupsSettings.adminOnly", {
        permissions: adminOnly
          .map((permission) => `**${t.get(`permissions.${permission}`)}**`)
          .join(", "),
      })}`,
    ];
  }

  private list(items: string[]): string {
    if (items.length === 0) return this.t.get("messages.groupsSettings.none");
    const listed = items.slice(0, MAX_LISTED).join(", ");
    return items.length > MAX_LISTED
      ? `${listed} +${items.length - MAX_LISTED}`
      : listed;
  }
}
