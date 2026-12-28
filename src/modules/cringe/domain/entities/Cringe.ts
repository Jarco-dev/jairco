export interface CringeMessage {
  channelDiscordId: string;
  messageDiscordId: string;
  content: string;
}

interface CringeProps {
  id: number;
  givenByDiscordId: string;
  receivedByDiscordId: string;
  message: CringeMessage | null;
  createdAt: Date;
}

export class Cringe {
  private constructor(private readonly props: CringeProps) {}

  static unsafe(props: CringeProps): Cringe {
    return new Cringe(props);
  }

  get id(): number {
    return this.props.id;
  }

  get givenByDiscordId(): string {
    return this.props.givenByDiscordId;
  }

  get receivedByDiscordId(): string {
    return this.props.receivedByDiscordId;
  }

  get message(): CringeMessage | null {
    return this.props.message;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
