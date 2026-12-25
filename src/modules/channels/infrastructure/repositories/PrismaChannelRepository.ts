import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { ChannelRepository } from "@/modules/channels/application/interfaces/ChannelRepository.ts";
import type { Channel } from "@/modules/channels/domain/entities/Channel.ts";
import { ChannelMapper } from "@/modules/channels/infrastructure/mappers/ChannelMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaChannelRepository implements ChannelRepository {
  private repo: PrismaRepository<"Channel">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Channel");
  }

  async saveAll(channels: Channel[]): Promise<ResultType<void, AppError>> {
    try {
      await this.db.client.transaction(async (tx) => {
        for (const channel of channels) {
          const data = {
            guildId: channel.guildId.value,
            stickerFilter: channel.stickerFilter,
            updatedAt: channel.updatedAt,
          };
          await tx.orm.public.Channel.upsert({
            create: {
              ...data,
              discordId: channel.discordId,
              createdAt: channel.createdAt,
            },
            update: data,
            conflictOn: ["discordId"],
          });
        }
      });
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to save channels", {
        error,
        discordIds: channels.map((channel) => channel.discordId),
      });
      return errRes(AppError.internal("Failed to save channels"));
    }
  }

  async findByDiscordId(
    discordId: string,
  ): Promise<ResultType<Channel | null, AppError>> {
    try {
      const channel = await this.repo.first({ discordId });
      return okRes(channel ? ChannelMapper.toDomain(channel) : null);
    } catch (error) {
      this.logger.error("Failed to find channel", { error, discordId });
      return errRes(AppError.internal("Failed to find channel"));
    }
  }

  async findAllWithStickerFilter(
    guildDiscordId: string,
  ): Promise<ResultType<Channel[], AppError>> {
    try {
      const channels = await this.repo
        .where({ stickerFilter: true })
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .orderBy((channel) => channel.id.asc())
        .all();
      return okRes(channels.map(ChannelMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find channels with a sticker filter", {
        error,
        guildDiscordId,
      });
      return errRes(
        AppError.internal("Failed to find channels with a sticker filter"),
      );
    }
  }
}
