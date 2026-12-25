import type { GuildMember } from "discord.js";
import { inject, injectable } from "inversify";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { WelcomeMessage } from "@/modules/welcome/presenter/discord/messages/WelcomeMessage.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";

@injectable()
export class WelcomeMemberAddEvent extends EventHandler<"guildMemberAdd"> {
  readonly event = "guildMemberAdd" as const;
  constructor(
    @inject(GetWelcomeSettingsUseCase)
    private getSettings: GetWelcomeSettingsUseCase,
  ) {
    super();
  }

  async handle(member: GuildMember): Promise<ResultType<void, AppError>> {
    const settings = await this.getSettings.execute({
      guildId: member.guild.id,
    });
    if (settings.isErr()) return errRes(settings.error);
    const { enabled, channelId, message } = settings.value;
    if (!enabled || !channelId || !message) return okRes(undefined);

    const channel = await member.guild.channels.fetch(channelId);
    if (channel?.isSendable())
      await channel.send(new WelcomeMessage(message, member.id).build());
    return okRes(undefined);
  }
}
