import { ActivityType, type Client } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { TaskHandler } from "@/shared/presenter/discord/interfaces/handlers/TaskHandler.ts";

@injectable()
export class UpdateStatusTask extends TaskHandler {
  readonly name = "updateStatus";
  readonly cronExpression = "*/5 * * * *";
  constructor(@inject(DiTypes.discord.Client) private client: Client<true>) {
    super();
  }

  handle(): ResultType<void, AppError> {
    const memberCount = this.client.guilds.cache.reduce(
      (total, guild) => total + guild.memberCount,
      0,
    );
    this.client.user.setActivity(`${memberCount} users`, {
      type: ActivityType.Watching,
    });
    return okRes(undefined);
  }
}
