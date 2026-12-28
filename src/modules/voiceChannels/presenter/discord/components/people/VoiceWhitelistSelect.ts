import type {
  AnySelectMenuInteraction,
  UserSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { buildVoiceUserListSelect } from "@/modules/voiceChannels/presenter/discord/lib/voiceUserList.ts";
import { VoiceAccessChanger } from "@/modules/voiceChannels/presenter/discord/services/VoiceAccessChanger.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class VoiceWhitelistSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "voiceWhitelist";
  readonly name = VoiceWhitelistSelect.NAME;

  constructor(@inject(VoiceAccessChanger) private changer: VoiceAccessChanger) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channelId?: string,
    userIds: string[] = [],
  ): UserSelectMenuBuilder {
    return buildVoiceUserListSelect(
      CustomId.encode(VoiceWhitelistSelect.NAME, channelId).encoded,
      t.get("messages.voice.selectUsers"),
      userIds,
    );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): UserSelectMenuBuilder {
    return VoiceWhitelistSelect.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: AnySelectMenuInteraction,
    channelId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.changer.change(i, channelId, "whitelisted");
  }
}
