import type { Interaction } from "discord.js";
import { inject, injectable } from "inversify";
import {
  SETTINGS_PAGES,
  type SettingsPage,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { AppPermissionString } from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

/** Any one of these gives access to the page. */
const PAGE_PERMISSIONS: Record<SettingsPage, AppPermissionString[]> = {
  counting: ["ManageCounting", "ManageCountingBlacklist"],
  wordSnake: ["ManageWordSnake"],
  cringe: ["ConfigureCringe"],
  welcome: ["ManageWelcome"],
  calendar: ["ConfigureCalendar"],
  stickerFilter: ["ManageStickerFilter"],
  reminders: ["ManageReminders"],
  voiceChannels: ["ConfigureVoiceChannels"],
  language: ["ManageLanguage"],
  groups: ["ManageGroups"],
};

@injectable()
export class SettingsAccess {
  constructor(
    @inject(PermissionChecker) private permissions: PermissionChecker,
  ) {}

  async getAllowedPages(
    i: Interaction,
  ): Promise<ResultType<SettingsPage[], AppError>> {
    const permissions = await this.permissions.getPermissions(i);
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes(
      SETTINGS_PAGES.filter((page) =>
        PAGE_PERMISSIONS[page].some((permission) =>
          permissions.value.has(permission),
        ),
      ),
    );
  }
}
