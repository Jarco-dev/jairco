import type { Group } from "@/modules/groups/domain/entities/Group.ts";
import { ADMIN_PERMISSIONS } from "@/modules/groups/domain/rules/GroupPermissionRules.ts";
import {
  AppPermissionBitField,
  type AppPermissionString,
} from "@/shared/kernel/values/AppPermissionBitField.ts";

/** Someone changing groups, who can only change what is below them. */
export class GroupActor {
  private readonly permissions: AppPermissionBitField;
  private readonly isAdmin: boolean;

  /** Administrators are above every group, whether Discord or a group makes them one. */
  constructor(
    isServerAdmin: boolean,
    private readonly groups: Group[],
  ) {
    this.permissions = AppPermissionBitField.unsafe(
      AppPermissionBitField.resolve(groups.map((group) => group.permissions)),
    );
    this.isAdmin =
      isServerAdmin ||
      this.permissions.has(AppPermissionBitField.Flags.Administrator, false);
  }

  /** Someone's own highest group can't be changed, even if other groups give them more access. */
  canManage(group: Group): boolean {
    if (this.isAdmin) return true;
    if (!this.canGive(group.permissions)) return false;

    const isMember = this.groups.some(
      (own) => own.id?.value === group.id?.value,
    );
    return (
      !isMember ||
      this.groups.some((own) => group.permissions.isLowerThan(own.permissions))
    );
  }

  /** The permissions that can be chosen for a group. */
  getGrantable(): AppPermissionString[] {
    const flags = Object.keys(
      AppPermissionBitField.Flags,
    ) as AppPermissionString[];
    return flags.filter((flag) =>
      this.canGive(
        AppPermissionBitField.unsafe(AppPermissionBitField.Flags[flag]),
      ),
    );
  }

  canGive(permissions: AppPermissionBitField): boolean {
    if (this.isAdmin) return true;
    if (ADMIN_PERMISSIONS.some((flag) => permissions.has(flag, false)))
      return false;
    return permissions.isLowerThan(this.permissions);
  }
}
