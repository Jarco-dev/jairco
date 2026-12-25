import type { AppPermissionString } from "@/shared/kernel/values/AppPermissionBitField.ts";

/** Only administrators can give these, or change groups that have them. */
export const ADMIN_PERMISSIONS: AppPermissionString[] = [
  "Administrator",
  "ManageGroups",
];
