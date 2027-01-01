import {
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class SaveVoiceLimitButton extends ButtonHandler {
  static readonly NAME = "saveVoiceLimit";
  readonly name = SaveVoiceLimitButton.NAME;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceLimitPanel)
    private panel: Panel<VoiceLimitPanelData>,
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GuildTranslator) private guildTranslator: GuildTranslator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(SaveVoiceLimitButton.NAME, stateId).encoded)
      .setLabel(t.get("messages.voice.saveLimit"))
      .setStyle(ButtonStyle.Success);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return SaveVoiceLimitButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const { channelId, userLimit } = state.value.data;
    // They can lose access or leave after opening the panel
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);

    const { channel, actor } = context.value;
    const applied = await this.dashboard.update(i, channel, {
      view: "none",
      apply: () => channel.setUserLimit(userLimit),
    });
    if (applied.isErr()) return errRes(applied.error);
    if (!applied.value) return okRes(undefined);

    const t = this.translator.forLocale(resolveLocale(i));
    const { components } = new StatusMessage(
      t,
      StatusMessageType.Success,
      "messages.voice.limitSaved",
      { limit: userLimit || t.get("messages.voice.unlimited") },
    ).build();
    await i.editReply({ components });
    const serverT = await this.guildTranslator.forGuild(channel.guild.id);
    await this.channelLogger.log(channel, "limited", {
      actor: userMention(actor.userId),
      limit: userLimit || serverT.get("messages.voice.unlimited"),
    });
    return okRes(undefined);
  }
}
