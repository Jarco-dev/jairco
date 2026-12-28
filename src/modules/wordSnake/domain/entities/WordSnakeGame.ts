import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";

interface WordSnakeGameProps {
  guildId: GuildId;
  currentWord: string | null;
  currentUserDiscordId: string | null;
  length: number;
  highestLength: number;
}

export class WordSnakeGame {
  private constructor(private readonly props: WordSnakeGameProps) {}

  static default(guildId: GuildId): WordSnakeGame {
    return new WordSnakeGame({
      guildId,
      currentWord: null,
      currentUserDiscordId: null,
      length: 0,
      highestLength: 0,
    });
  }

  static unsafe(props: WordSnakeGameProps): WordSnakeGame {
    return new WordSnakeGame(props);
  }

  /** The letter the next word has to start with, null when any word may start the snake. */
  get nextLetter(): string | null {
    return this.props.currentWord?.at(-1) ?? null;
  }

  fits(word: SnakeWord): boolean {
    return this.nextLetter === null || word.firstLetter === this.nextLetter;
  }

  addWord(userDiscordId: string, word: SnakeWord): void {
    this.props.currentWord = word.value;
    this.props.currentUserDiscordId = userDiscordId;
    this.props.length++;
  }

  end(): { length: number; previousHighest: number } {
    const { length, highestLength } = this.props;
    this.props.highestLength = Math.max(length, highestLength);
    this.props.currentWord = null;
    this.props.currentUserDiscordId = null;
    this.props.length = 0;
    return { length, previousHighest: highestLength };
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get currentWord(): string | null {
    return this.props.currentWord;
  }

  get currentUserDiscordId(): string | null {
    return this.props.currentUserDiscordId;
  }

  get length(): number {
    return this.props.length;
  }

  get highestLength(): number {
    return this.props.highestLength;
  }
}
