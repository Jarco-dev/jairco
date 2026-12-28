export interface GetMemberPermissionsInput {
  guildId: string;
  userId: string;
  roleIds: string[];
}

export interface GetMemberPermissionsOutput {
  permissions: bigint;
  groupNames: string[];
}
