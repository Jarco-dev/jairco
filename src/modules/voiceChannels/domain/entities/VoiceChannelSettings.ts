import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface VoiceChannelSettingsProps {
  guildId: GuildId;
  enabled: boolean;
  triggerChannelId: string | null;
  categoryId: string | null;
  nameTemplate: string;
  userLimit: number;
  locked: boolean;
  hidden: boolean;
  claimDelayMinutes: number;
  logPresence: boolean;
  logActions: boolean;
}

export type VoiceChannelSettingsChanges = Partial<
  Omit<VoiceChannelSettingsProps, "guildId">
>;

export class VoiceChannelSettings {
  private constructor(private readonly props: VoiceChannelSettingsProps) {}

  static default(guildId: GuildId): VoiceChannelSettings {
    return new VoiceChannelSettings({
      guildId,
      enabled: false,
      triggerChannelId: null,
      categoryId: null,
      nameTemplate: VOICE_CHANNEL_RULES.DEFAULT_NAME_TEMPLATE,
      userLimit: 0,
      locked: false,
      hidden: false,
      claimDelayMinutes: 5,
      logPresence: true,
      logActions: true,
    });
  }

  static unsafe(props: VoiceChannelSettingsProps): VoiceChannelSettings {
    return new VoiceChannelSettings(props);
  }

  /** The feature can only be enabled when this is true. */
  get isComplete(): boolean {
    return (
      this.props.triggerChannelId !== null && this.props.categoryId !== null
    );
  }

  update(
    changes: VoiceChannelSettingsChanges,
  ): ResultType<VoiceChannelSettings, AppError> {
    const updated = new VoiceChannelSettings({ ...this.props, ...changes });
    const { nameTemplate, userLimit, claimDelayMinutes } = updated;
    const { MAX_NAME_LENGTH, MAX_USER_LIMIT, MAX_CLAIM_DELAY_MINUTES } =
      VOICE_CHANNEL_RULES;
    if (!nameTemplate.trim() || nameTemplate.length > MAX_NAME_LENGTH)
      return errRes(AppError.validation("Invalid name template"));
    if (!isWholeNumberUpTo(userLimit, MAX_USER_LIMIT))
      return errRes(AppError.validation("Invalid user limit"));
    if (!isWholeNumberUpTo(claimDelayMinutes, MAX_CLAIM_DELAY_MINUTES))
      return errRes(AppError.validation("Invalid claim delay"));

    if (updated.enabled && !updated.isComplete) {
      if (changes.enabled)
        return errRes(AppError.validation("Settings are incomplete"));
      return okRes(
        new VoiceChannelSettings({ ...updated.props, enabled: false }),
      );
    }
    return okRes(updated);
  }

  getChannelName(displayName: string): string {
    const { USER_PLACEHOLDER, MAX_NAME_LENGTH } = VOICE_CHANNEL_RULES;
    return (
      this.props.nameTemplate
        .replaceAll(USER_PLACEHOLDER, () => displayName)
        .slice(0, MAX_NAME_LENGTH)
        .trim() || displayName
    );
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get enabled(): boolean {
    return this.props.enabled;
  }

  get triggerChannelId(): string | null {
    return this.props.triggerChannelId;
  }

  get categoryId(): string | null {
    return this.props.categoryId;
  }

  get nameTemplate(): string {
    return this.props.nameTemplate;
  }

  get userLimit(): number {
    return this.props.userLimit;
  }

  get locked(): boolean {
    return this.props.locked;
  }

  get hidden(): boolean {
    return this.props.hidden;
  }

  get claimDelayMinutes(): number {
    return this.props.claimDelayMinutes;
  }

  get logPresence(): boolean {
    return this.props.logPresence;
  }

  get logActions(): boolean {
    return this.props.logActions;
  }
}

function isWholeNumberUpTo(value: number, max: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= max;
}
