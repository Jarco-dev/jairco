import {
  type AnySelectMenuInteraction,
  ChannelSelectMenuBuilder,
  ChannelType,
  channelMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { UpdateWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/UpdateWordSnakeSettingsUseCase.ts";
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
export class WordSnakeChannelSelect extends SelectMenuHandler<ChannelSelectMenuBuilder> {
  static readonly NAME = "wordSnakeChannelSelect";
  readonly name = WordSnakeChannelSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateWordSnakeSettingsUseCase)
    private updateSettings: UpdateWordSnakeSettingsUseCase,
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
      .setCustomId(
        CustomId.encode(WordSnakeChannelSelect.NAME, stateId).encoded,
      )
      .setPlaceholder(t.get("messages.settings.selectChannel"))
      .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
      .setMinValues(0);
    return channelId ? select.setDefaultChannels(channelId) : select;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ChannelSelectMenuBuilder {
    return WordSnakeChannelSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageWordSnake;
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
      const missing = await getMissingChannelPermissions(i.guild, channelId, [
        "ViewChannel",
        "SendMessages",
        "ReadMessageHistory",
        "ManageMessages",
        "AddReactions",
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

    const updated = await this.updateSettings.execute({
      guildId: i.guildId,
      changes: { channelId },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
