import {
  type AnySelectMenuInteraction,
  bold,
  ChannelSelectMenuBuilder,
  ChannelType,
  escapeMarkdown,
  type Guild,
  PermissionsBitField,
  type PermissionsString,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { UpdateVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceChannelSettingsUseCase.ts";
import {
  readOverwrites,
  VOICE_BOT_PERMISSIONS,
} from "@/modules/voiceChannels/presenter/discord/lib/voiceOverwrites.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { getMissingChannelPermissions } from "@/shared/presenter/discord/lib/getMissingChannelPermissions.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class VoiceCategorySelect extends SelectMenuHandler<ChannelSelectMenuBuilder> {
  static readonly NAME = "voiceCategorySelect";
  readonly name = VoiceCategorySelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateVoiceChannelSettingsUseCase)
    private updateSettings: UpdateVoiceChannelSettingsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    channelId?: string | null,
  ): ChannelSelectMenuBuilder {
    const select = new ChannelSelectMenuBuilder()
      .setCustomId(CustomId.encode(VoiceCategorySelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("messages.voiceChannelsSettings.selectCategory"))
      .setChannelTypes(ChannelType.GuildCategory)
      .setMinValues(0);
    return channelId ? select.setDefaultChannels(channelId) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ChannelSelectMenuBuilder {
    return VoiceCategorySelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ConfigureVoiceChannels;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const channelId = i.values[0] ?? null;
    if (channelId) {
      const missing = await this.getMissingPermissions(i.guild, channelId);
      if (missing.length > 0) {
        const t = this.translator.forLocale(resolveLocale(i));
        await replyStatus(
          i,
          t,
          StatusMessageType.Error,
          "messages.settings.missingChannelPermissions",
          {
            // Discord doesn't show mentions of every type of channel
            channel: bold(
              escapeMarkdown(
                i.guild.channels.cache.get(channelId)?.name ?? channelId,
              ),
            ),
            permissions: missing.join(", "),
          },
        );
        return okRes(undefined);
      }
    }

    const updated = await this.updateSettings.execute({
      guildId: i.guildId,
      changes: { categoryId: channelId },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }

  /** Discord also refuses to copy permissions that the bot doesn't have itself. */
  private async getMissingPermissions(
    guild: Guild,
    categoryId: string,
  ): Promise<PermissionsString[]> {
    const missing = await getMissingChannelPermissions(guild, categoryId, [
      ...VOICE_BOT_PERMISSIONS,
      "ManageRoles",
    ]);
    const category = guild.channels.cache.get(categoryId);
    if (category?.type !== ChannelType.GuildCategory) return missing;
    const copied = readOverwrites(category).reduce(
      (all, { allow, deny }) => all | allow | deny,
      0n,
    );
    const { permissions } = await guild.members.fetchMe();
    return [
      ...new Set([
        ...missing,
        ...permissions.missing(new PermissionsBitField(copied)),
      ]),
    ];
  }
}
