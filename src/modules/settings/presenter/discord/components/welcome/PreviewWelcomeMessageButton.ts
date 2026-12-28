import {
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  MessageFlags,
} from "discord.js";
import { inject, injectable } from "inversify";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { WelcomeMessage } from "@/modules/welcome/presenter/discord/messages/WelcomeMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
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

@injectable()
export class PreviewWelcomeMessageButton extends ButtonHandler {
  static readonly NAME = "previewWelcomeMessage";
  readonly name = PreviewWelcomeMessageButton.NAME;

  constructor(
    @inject(GetWelcomeSettingsUseCase)
    private getSettings: GetWelcomeSettingsUseCase,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(PreviewWelcomeMessageButton.NAME, stateId).encoded,
      )
      .setLabel(t.get("messages.welcomeSettings.preview"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return PreviewWelcomeMessageButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageWelcome;
  }

  async handle(i: ButtonInteraction): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const settings = await this.getSettings.execute({ guildId: i.guildId });
    if (settings.isErr()) return errRes(settings.error);
    if (!settings.value.message)
      return errRes(AppError.notFound("Welcome message isn't set"));

    await i.reply({
      ...new WelcomeMessage(settings.value.message, i.user.id).build(),
      flags: MessageFlags.Ephemeral,
    });
    return okRes(undefined);
  }
}
