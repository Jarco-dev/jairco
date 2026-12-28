import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import type {
  AppPermissionBitField,
  AppPermissionString,
} from "@/shared/kernel/values/AppPermissionBitField.ts";

export interface GetGroupsInput {
  guildId: string;
}

export interface GroupActorInput {
  guildId: string;
  userId: string;
  roleIds: string[];
  isServerAdmin: boolean;
}

export interface GetGroupInput {
  guildId: string;
  groupId: number;
  actor: GroupActorInput;
}

export interface GetGroupOutput {
  group: Group;
  roleDiscordIds: string[];
  userDiscordIds: string[];
  /** Whether the actor may change this group. */
  canManage: boolean;
  /** What the actor may give to this group. */
  grantable: AppPermissionString[];
}

export interface CreateGroupInput {
  guildId: string;
  name: string;
}

export interface UpdateGroupInput {
  guildId: string;
  groupId: number;
  actor: GroupActorInput;
  changes: {
    addRoleIds?: string[];
    removeRoleIds?: string[];
    addUserIds?: string[];
    removeUserIds?: string[];
    permissions?: AppPermissionBitField;
  };
}

export interface DeleteGroupInput {
  guildId: string;
  groupId: number;
  actor: GroupActorInput;
}

export interface RemoveMemberFromGroupsInput {
  guildId: string;
  userId: string;
}
