import {
  type AnySelectMenuInteraction,
  ChannelSelectMenuBuilder,
  ChannelType,
  channelMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { UpdateStickerFilterChannelsUseCase } from "@/modules/channels/application/usecases/UpdateStickerFilterChannelsUseCase.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
export class StickerFilterChannelSelect extends SelectMenuHandler<ChannelSelectMenuBuilder> {
  static readonly NAME = "stickerFilterChannelSelect";
  readonly name = StickerFilterChannelSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateStickerFilterChannelsUseCase)
    private updateChannels: UpdateStickerFilterChannelsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    channelIds: string[] = [],
  ): ChannelSelectMenuBuilder {
    const select = new ChannelSelectMenuBuilder()
      .setCustomId(
        CustomId.encode(StickerFilterChannelSelect.NAME, stateId).encoded,
      )
      .setPlaceholder(t.get("messages.settings.selectChannels"))
      .setChannelTypes(
        ChannelType.GuildText,
        ChannelType.GuildAnnouncement,
        ChannelType.GuildVoice,
        ChannelType.GuildStageVoice,
        ChannelType.GuildForum,
        ChannelType.GuildMedia,
      )
      .setMinValues(0)
      .setMaxValues(25);
    return channelIds.length > 0
      ? select.setDefaultChannels(channelIds)
      : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ChannelSelectMenuBuilder {
    return StickerFilterChannelSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageStickerFilter;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const { shownIds } = state.value.data;
    const enableIds = i.values.filter((id) => !shownIds.includes(id));

    for (const channelId of enableIds) {
      const missing = await getMissingChannelPermissions(i.guild, channelId, [
        "ViewChannel",
        "ManageMessages",
      ]);
      if (missing.length > 0) {
        const t = this.translator.forLocale(resolveLocale(i));
        await replyStatus(
          i,
          t,
          StatusMessageType.Error,
          "messages.settings.missingChannelPermissions",
          {
            channel: channelMention(channelId),
            permissions: missing.join(", "),
          },
        );
        return okRes(undefined);
      }
    }

    const updated = await this.updateChannels.execute({
      guildId: i.guildId,
      enableIds,
      disableIds: shownIds.filter((id) => !i.values.includes(id)),
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
