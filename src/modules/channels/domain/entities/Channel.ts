import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface ChannelProps {
  guildId: GuildId;
  discordId: string;
  stickerFilter: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Channel {
  private constructor(private readonly props: ChannelProps) {}

  static create(props: ChannelProps): ResultType<Channel, AppError> {
    if (props.discordId.length === 0)
      return errRes(AppError.validation("Invalid channel discordId"));
    return okRes(new Channel(props));
  }

  static unsafe(props: ChannelProps): Channel {
    return new Channel(props);
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get discordId(): string {
    return this.props.discordId;
  }

  get stickerFilter(): boolean {
    return this.props.stickerFilter;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
