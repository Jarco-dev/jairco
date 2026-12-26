import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import { VoiceChannelMapper } from "@/modules/voiceChannels/infrastructure/mappers/VoiceChannelMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
@injectable()
export class PrismaVoiceChannelRepository implements VoiceChannelRepository {
  private repo: PrismaRepository<"VoiceChannel">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("VoiceChannel");
  }

  async save(
    channel: PersonalVoiceChannel,
  ): Promise<ResultType<void, AppError>> {
    const data = {
      guildId: channel.guildId.value,
      discordId: channel.discordId,
      ownerId: channel.owner.id.value,
      ownerLeftAt: channel.ownerLeftAt,
      locked: channel.locked,
      hidden: channel.hidden,
      dashboardMessageId: channel.dashboardMessageId,
      createdAt: channel.createdAt,
    };
    const members = channel.members.map((member) => ({
      userId: member.id.value,
      access: member.access,
    }));

    try {
      await this.db.client.transaction(async (tx) => {
        const { VoiceChannel, VoiceChannelMember } = tx.orm.public;
        const { id: voiceChannelId } = channel.id
          ? await VoiceChannel.where({ id: channel.id })
              .updateAll(data)
              .firstOrThrow()
          : await VoiceChannel.create(data);

        await VoiceChannelMember.where({ voiceChannelId }).deleteAll();
        await VoiceChannelMember.createAndCount(
          members.map((member) => ({ voiceChannelId, ...member })),
        );
      });
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to save voice channel", {
        error,
        data,
        members,
      });
      return errRes(AppError.internal("Failed to save voice channel"));
    }
  }

  async findByDiscordId(
    discordId: string,
  ): Promise<ResultType<PersonalVoiceChannel | null, AppError>> {
    try {
      const channel = await this.withUsers().where({ discordId }).first();
      return okRes(channel ? VoiceChannelMapper.toDomain(channel) : null);
    } catch (error) {
      this.logger.error("Failed to find voice channel", { error, discordId });
      return errRes(AppError.internal("Failed to find voice channel"));
    }
  }

  async findByOwner(
    guildDiscordId: string,
    ownerDiscordId: string,
  ): Promise<ResultType<PersonalVoiceChannel | null, AppError>> {
    try {
      const channel = await this.withUsers()
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .where((row) => row.Owner.some({ discordId: ownerDiscordId }))
        .first();
      return okRes(channel ? VoiceChannelMapper.toDomain(channel) : null);
    } catch (error) {
      this.logger.error("Failed to find voice channel by owner", {
        error,
        guildDiscordId,
        ownerDiscordId,
      });
      return errRes(AppError.internal("Failed to find voice channel by owner"));
    }
  }

  async findAllByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<PersonalVoiceChannel[], AppError>> {
    try {
      const channels = await this.withUsers()
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .orderBy((row) => row.id.asc())
        .all();
      return okRes(channels.map(VoiceChannelMapper.toDomain));
    } catch (error) {
      this.logger.error("Failed to find voice channels of guild", {
        error,
        guildDiscordId,
      });
      return errRes(
        AppError.internal("Failed to find voice channels of guild"),
      );
    }
  }

  async deleteByDiscordId(
    discordId: string,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.repo.where({ discordId }).deleteAndCount();
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete voice channel", { error, discordId });
      return errRes(AppError.internal("Failed to delete voice channel"));
    }
  }

  async countAll(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count voice channels", { error });
      return errRes(AppError.internal("Failed to count voice channels"));
    }
  }

  private withUsers() {
    return this.repo
      .include("Owner")
      .include("Members", (members) => members.include("User"));
  }
}
