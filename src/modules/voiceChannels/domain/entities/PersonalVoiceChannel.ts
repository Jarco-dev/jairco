import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceAccess } from "@/modules/voiceChannels/domain/values/VoiceAccess.ts";
import type { VoiceActor } from "@/modules/voiceChannels/domain/values/VoiceActor.ts";
import type { VoiceUser } from "@/modules/voiceChannels/domain/values/VoiceUser.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
export interface VoiceMember extends VoiceUser {
  access: VoiceAccess;
}

interface PersonalVoiceChannelProps {
  id?: number;
  guildId: GuildId;
  discordId: string;
  owner: VoiceUser;
  /** Set while the owner isn't in the call. */
  ownerLeftAt: Date | null;
  locked: boolean;
  hidden: boolean;
  dashboardMessageId: string | null;
  createdAt: Date;
  members: VoiceMember[];
}

export type SetVoiceAccessOutcome = "updated" | "limitReached" | "isOwner";

export type ClaimVoiceChannelOutcome =
  | { type: "claimed" }
  | { type: "alreadyOwner" }
  | { type: "ownerPresent" }
  | { type: "tooEarly"; claimableAt: Date };

/** A temporary voice channel, bans only exist as permissions in Discord. */
export class PersonalVoiceChannel {
  private constructor(private readonly props: PersonalVoiceChannelProps) {}

  static create(
    props: Omit<
      PersonalVoiceChannelProps,
      "id" | "ownerLeftAt" | "dashboardMessageId" | "members"
    >,
  ): PersonalVoiceChannel {
    return new PersonalVoiceChannel({
      ...props,
      ownerLeftAt: null,
      dashboardMessageId: null,
      members: [],
    });
  }

  static unsafe(props: PersonalVoiceChannelProps): PersonalVoiceChannel {
    return new PersonalVoiceChannel(props);
  }

  isOwner(userId: string): boolean {
    return this.props.owner.discordId === userId;
  }

  isAdmin(userId: string): boolean {
    return this.getUserIds("admin").includes(userId);
  }

  /** Whether they can always join, also when the channel is locked. */
  hasAccess(userId: string): boolean {
    return (
      this.isOwner(userId) ||
      this.props.members.some((member) => member.discordId === userId)
    );
  }

  canManage(actor: VoiceActor): boolean {
    return this.hasOwnerRights(actor) || this.isAdmin(actor.userId);
  }

  /** Whether they can choose admins and transfer the channel. */
  hasOwnerRights(actor: VoiceActor): boolean {
    return actor.isManager || this.isOwner(actor.userId);
  }

  /** Admins can't act on the owner or on each other. */
  canModerate(actor: VoiceActor, targetId: string): boolean {
    if (actor.userId === targetId) return false;
    if (this.hasOwnerRights(actor)) return true;
    return (
      this.isAdmin(actor.userId) &&
      !this.isOwner(targetId) &&
      !this.isAdmin(targetId)
    );
  }

  setRestrictions(
    actor: VoiceActor,
    changes: { locked?: boolean; hidden?: boolean },
  ): ResultType<void, AppError> {
    if (!this.canManage(actor)) return errRes(AppError.unauthorized());
    this.props.locked = changes.locked ?? this.props.locked;
    this.props.hidden = changes.hidden ?? this.props.hidden;
    return okRes(undefined);
  }

  setAccess(
    actor: VoiceActor,
    access: VoiceAccess,
    add: VoiceUser[],
    removeIds: string[],
  ): ResultType<SetVoiceAccessOutcome, AppError> {
    const isAllowed =
      access === "admin" ? this.hasOwnerRights(actor) : this.canManage(actor);
    const demotesAdmin =
      access !== "admin" && add.some((user) => this.isAdmin(user.discordId));
    if (!isAllowed || (demotesAdmin && !this.hasOwnerRights(actor)))
      return errRes(AppError.unauthorized());
    if (add.some((user) => this.isOwner(user.discordId)))
      return okRes("isOwner");

    const addedIds = add.map((user) => user.discordId);
    const members = [
      ...this.props.members.filter(
        (member) =>
          !addedIds.includes(member.discordId) &&
          !(member.access === access && removeIds.includes(member.discordId)),
      ),
      ...add.map((user) => ({ ...user, access })),
    ];
    if (
      members.filter((member) => member.access === access).length >
      VOICE_CHANNEL_RULES.MAX_MEMBERS_PER_ACCESS
    )
      return okRes("limitReached");
    this.props.members = members;
    return okRes("updated");
  }

  /** Takes away all access they were given. */
  revokeAccess(
    actor: VoiceActor,
    targetId: string,
  ): ResultType<void, AppError> {
    if (!this.canModerate(actor, targetId) || this.isOwner(targetId))
      return errRes(AppError.unauthorized());
    this.removeMember(targetId);
    return okRes(undefined);
  }

  /** The previous owner becomes a normal user. */
  transfer(actor: VoiceActor, target: VoiceUser): ResultType<void, AppError> {
    // Managers have to claim the channel to become the owner themselves
    if (!this.hasOwnerRights(actor) || actor.userId === target.discordId)
      return errRes(AppError.unauthorized());
    this.setOwner(target);
    return okRes(undefined);
  }

  /** The claimer has to be in the call. */
  claim(
    actor: VoiceActor,
    user: VoiceUser,
    context: { presentIds: string[]; now: Date; delayMinutes: number },
  ): ClaimVoiceChannelOutcome {
    const { presentIds, now, delayMinutes } = context;
    if (this.isOwner(user.discordId)) return { type: "alreadyOwner" };
    // Only managers can take the channel from an owner who is in the call
    if (!actor.isManager) {
      const claimableAt = this.getClaimableAt(delayMinutes);
      if (presentIds.includes(this.props.owner.discordId) || !claimableAt)
        return { type: "ownerPresent" };

      const hasPriority =
        this.isAdmin(user.discordId) ||
        !presentIds.some((userId) => this.isAdmin(userId));
      if (!hasPriority && now < claimableAt)
        return { type: "tooEarly", claimableAt };
    }
    this.setOwner(user);
    return { type: "claimed" };
  }

  /** When everyone in the call can claim, even if there is an admin. */
  getClaimableAt(delayMinutes: number): Date | null {
    const { ownerLeftAt } = this.props;
    return ownerLeftAt
      ? new Date(ownerLeftAt.getTime() + delayMinutes * 60 * 1000)
      : null;
  }

  setOwnerPresence(isPresent: boolean, now: Date): void {
    this.props.ownerLeftAt = isPresent ? null : (this.props.ownerLeftAt ?? now);
  }

  /** Takes over everything people can change from an earlier version. */
  restore(previous: PersonalVoiceChannel): void {
    const { owner, ownerLeftAt, locked, hidden, members } = previous.props;
    Object.assign(this.props, { owner, ownerLeftAt, locked, hidden, members });
  }

  setDashboardMessage(messageId: string): void {
    this.props.dashboardMessageId = messageId;
  }

  getUserIds(access: VoiceAccess): string[] {
    return this.props.members
      .filter((member) => member.access === access)
      .map((member) => member.discordId);
  }

  private setOwner(user: VoiceUser): void {
    this.removeMember(user.discordId);
    this.props.owner = user;
    this.props.ownerLeftAt = null;
  }

  private removeMember(userId: string): void {
    this.props.members = this.props.members.filter(
      (member) => member.discordId !== userId,
    );
  }

  get id(): number | undefined {
    return this.props.id;
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get discordId(): string {
    return this.props.discordId;
  }

  get owner(): VoiceUser {
    return this.props.owner;
  }

  get ownerLeftAt(): Date | null {
    return this.props.ownerLeftAt;
  }

  get locked(): boolean {
    return this.props.locked;
  }

  get hidden(): boolean {
    return this.props.hidden;
  }

  get dashboardMessageId(): string | null {
    return this.props.dashboardMessageId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get members(): readonly VoiceMember[] {
    return this.props.members;
  }
}
