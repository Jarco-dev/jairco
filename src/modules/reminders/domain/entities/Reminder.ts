import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { REMINDER_RULES } from "@/modules/reminders/domain/rules/ReminderRules.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface ReminderProps {
  id?: number;
  guildId: GuildId;
  channelDiscordId: string;
  roleDiscordId: string | null;
  message: string;
  cronExpression: string;
  nextRunAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class Reminder {
  private constructor(private readonly props: ReminderProps) {}

  static create(props: ReminderProps): ResultType<Reminder, AppError> {
    if (
      !props.message.trim() ||
      props.message.length > REMINDER_RULES.MAX_MESSAGE_LENGTH
    ) {
      return errRes(AppError.validation("Invalid reminder message"));
    }
    return okRes(new Reminder(props));
  }

  static unsafe(props: ReminderProps): Reminder {
    return new Reminder(props);
  }

  isTooLate(now: Date): boolean {
    return (
      now.getTime() - this.props.nextRunAt.getTime() >
      REMINDER_RULES.MAX_DELAY_MS
    );
  }

  get id(): number | undefined {
    return this.props.id;
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get channelDiscordId(): string {
    return this.props.channelDiscordId;
  }

  get roleDiscordId(): string | null {
    return this.props.roleDiscordId;
  }

  get message(): string {
    return this.props.message;
  }

  get cronExpression(): string {
    return this.props.cronExpression;
  }

  get nextRunAt(): Date {
    return this.props.nextRunAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
