import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceJoinRequester } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceJoinRequester.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
@injectable()
export class RequestVoiceSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "requestVoice";
  readonly name = RequestVoiceSelect.NAME;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceJoinRequester)
    private requester: VoiceJoinRequester,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channels: { id: string; name: string }[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(RequestVoiceSelect.NAME).encoded)
      .setPlaceholder(t.get("messages.voice.request.select"))
      .addOptions(channels.map(({ id, name }) => ({ label: name, value: id })));
  }

  getBuilder(t: LocaleTranslator): StringSelectMenuBuilder {
    return RequestVoiceSelect.build(t);
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: AnySelectMenuInteraction,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    return this.requester.request(i, i.values[0]);
  }
}
