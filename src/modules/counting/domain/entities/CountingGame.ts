import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";

interface CountingGameProps {
  guildId: GuildId;
  currentCount: number;
  highestCount: number;
  currentUserDiscordId: string | null;
}

export type CountOutcome =
  | { type: "correct"; count: number }
  | {
      type: "incorrect";
      number: number;
      count: number;
      previousHighest: number;
    };

export class CountingGame {
  private constructor(private readonly props: CountingGameProps) {}

  static default(guildId: GuildId): CountingGame {
    return new CountingGame({
      guildId,
      currentCount: 0,
      highestCount: 0,
      currentUserDiscordId: null,
    });
  }

  static unsafe(props: CountingGameProps): CountingGame {
    return new CountingGame(props);
  }

  submit(userDiscordId: string, number: number): CountOutcome {
    const { currentCount, highestCount } = this.props;

    if (number === currentCount + 1) {
      this.props.currentCount = number;
      this.props.currentUserDiscordId = userDiscordId;
      return { type: "correct", count: number };
    }

    this.props.highestCount = Math.max(highestCount, currentCount);
    this.props.currentCount = 0;
    this.props.currentUserDiscordId = null;
    return {
      type: "incorrect",
      number,
      count: currentCount,
      previousHighest: highestCount,
    };
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get currentCount(): number {
    return this.props.currentCount;
  }

  get highestCount(): number {
    return this.props.highestCount;
  }

  get currentUserDiscordId(): string | null {
    return this.props.currentUserDiscordId;
  }
}
