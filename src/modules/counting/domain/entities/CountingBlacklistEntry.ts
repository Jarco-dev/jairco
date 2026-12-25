interface CountingBlacklistEntryProps {
  id: number;
  userDiscordId: string;
  givenByDiscordId: string;
  reason: string | null;
  createdAt: Date;
}

export class CountingBlacklistEntry {
  private constructor(private readonly props: CountingBlacklistEntryProps) {}

  static unsafe(props: CountingBlacklistEntryProps): CountingBlacklistEntry {
    return new CountingBlacklistEntry(props);
  }

  get id(): number {
    return this.props.id;
  }

  get userDiscordId(): string {
    return this.props.userDiscordId;
  }

  get givenByDiscordId(): string {
    return this.props.givenByDiscordId;
  }

  get reason(): string | null {
    return this.props.reason;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
