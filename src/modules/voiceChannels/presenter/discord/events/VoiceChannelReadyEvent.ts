import type { Client } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceChannelLifecycle } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLifecycle.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
@injectable()
export class VoiceChannelReadyEvent extends EventHandler<"clientReady"> {
  readonly event = "clientReady" as const;
  readonly once = true;

  constructor(
    @inject(VoiceChannelLifecycle) private lifecycle: VoiceChannelLifecycle,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    super();
  }

  async handle(client: Client<true>): Promise<ResultType<void, AppError>> {
    for (const guild of client.guilds.cache.values()) {
      if (!guild.available) continue;
      const result = await this.lifecycle.reconcile(guild);
      if (result.isErr())
        this.logger.error("[VoiceChannels] Failed to check voice channels", {
          error: result.error,
          guildId: guild.id,
        });
    }
    return okRes(undefined);
  }
}
