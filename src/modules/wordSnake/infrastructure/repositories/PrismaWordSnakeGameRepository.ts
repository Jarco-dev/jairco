import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import type { WordSnakeGame } from "@/modules/wordSnake/domain/entities/WordSnakeGame.ts";
import type { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";
import { WordSnakeGameMapper } from "@/modules/wordSnake/infrastructure/mappers/WordSnakeGameMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaWordSnakeGameRepository implements WordSnakeGameRepository {
  private repo: PrismaRepository<"WordSnakeGame">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("WordSnakeGame");
  }

  async save(game: WordSnakeGame): Promise<ResultType<void, AppError>> {
    const guildId = game.guildId.value;
    const data = {
      currentWord: game.currentWord,
      currentUserDiscordId: game.currentUserDiscordId,
      length: game.length,
      highestLength: game.highestLength,
    };

    try {
      await this.db.client.transaction(async (tx) => {
        const { WordSnakeGame, WordSnakeUsedWord } = tx.orm.public;
        await WordSnakeGame.upsert({
          create: { guildId, ...data },
          update: data,
          conflictOn: ["guildId"],
        });
        if (game.currentWord) {
          await WordSnakeUsedWord.createAndCount(
            [{ guildId, word: game.currentWord }],
            { onConflict: "skip" },
          );
        } else {
          await WordSnakeUsedWord.where({ guildId }).deleteAndCount();
        }
      });
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to save word snake game", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save word snake game"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<WordSnakeGame | null, AppError>> {
    try {
      const dbGame = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(dbGame ? WordSnakeGameMapper.toDomain(dbGame) : null);
    } catch (error) {
      this.logger.error("Failed to find word snake game", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find word snake game"));
    }
  }

  async findLongestCurrentLength(): Promise<ResultType<number, AppError>> {
    try {
      const { highest } = await this.repo.aggregate((aggregate) => ({
        highest: aggregate.max("length"),
      }));
      return okRes(highest ?? 0);
    } catch (error) {
      this.logger.error("Failed to get longest current snake", { error });
      return errRes(AppError.internal("Failed to get longest current snake"));
    }
  }

  async isWordUsed(
    guildId: GuildId,
    word: SnakeWord,
  ): Promise<ResultType<boolean, AppError>> {
    try {
      const usedWord = await this.db.client.orm.public.WordSnakeUsedWord.first({
        guildId: guildId.value,
        word: word.value,
      });
      return okRes(usedWord !== null);
    } catch (error) {
      this.logger.error("Failed to check used word", {
        error,
        guildId: guildId.value,
        word: word.value,
      });
      return errRes(AppError.internal("Failed to check used word"));
    }
  }
}
