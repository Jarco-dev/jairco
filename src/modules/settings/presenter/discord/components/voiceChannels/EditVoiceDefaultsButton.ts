import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { EditVoiceDefaultsModal } from "@/modules/settings/presenter/discord/components/voiceChannels/EditVoiceDefaultsModal.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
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
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";

@injectable()
export class EditVoiceDefaultsButton extends ButtonHandler {
  static readonly NAME = "editVoiceDefaults";
  readonly name = EditVoiceDefaultsButton.NAME;

  constructor(
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(EditVoiceDefaultsButton.NAME, stateId).encoded,
      )
      .setLabel(t.get("messages.voiceChannelsSettings.edit"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return EditVoiceDefaultsButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ConfigureVoiceChannels;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const settings = await this.getSettings.execute({ guildId: i.guildId });
    if (settings.isErr()) return errRes(settings.error);
    const t = this.translator.forLocale(resolveLocale(i));
    await i.showModal(EditVoiceDefaultsModal.build(t, stateId, settings.value));
    return okRes(undefined);
  }
}
