import {
  type CategoryChannel,
  OverwriteType,
  PermissionFlagsBits,
  PermissionsBitField,
  type PermissionsString,
  type VoiceChannel,
} from "discord.js";
export interface VoiceOverwrite {
  id: string;
  type: OverwriteType;
  allow: bigint;
  deny: bigint;
}

interface VoiceOverwriteOptions {
  /** The permissions of the category. */
  base: VoiceOverwrite[];
  everyoneId: string;
  botId: string;
  locked: boolean;
  hidden: boolean;
  /** Users who can always join. */
  accessIds: string[];
  presentIds: string[];
  bannedIds: string[];
}

const { ViewChannel, Connect } = PermissionFlagsBits;
const JOIN = ViewChannel | Connect;

/** What the bot needs to manage voice channels in a category. */
export const VOICE_BOT_PERMISSIONS = [
  "ViewChannel",
  "Connect",
  "SendMessages",
  "ReadMessageHistory",
  "ManageChannels",
  "MoveMembers",
] satisfies PermissionsString[];

export function buildVoiceOverwrites(
  options: VoiceOverwriteOptions,
): VoiceOverwrite[] {
  const { everyoneId, botId, locked, hidden } = options;
  const restricted = (locked ? Connect : 0n) | (hidden ? ViewChannel : 0n);
  const overwrites = new Map<string, VoiceOverwrite>();
  // A role that allows something wins from @everyone, so those have to go as well
  for (const overwrite of options.base) {
    const isRole = overwrite.type === OverwriteType.Role;
    overwrites.set(overwrite.id, {
      ...overwrite,
      allow: isRole ? overwrite.allow & ~restricted : overwrite.allow,
    });
  }

  const change = (
    id: string,
    type: OverwriteType,
    allow: bigint,
    deny: bigint,
  ): void => {
    const current = overwrites.get(id) ?? { allow: 0n, deny: 0n };
    overwrites.set(id, {
      id,
      type,
      allow: (current.allow & ~deny) | allow,
      deny: (current.deny & ~allow) | deny,
    });
  };

  change(everyoneId, OverwriteType.Role, 0n, restricted);
  for (const id of options.bannedIds)
    change(id, OverwriteType.Member, 0n, Connect);
  // The side chat needs these too, so people in the call would lose it
  if (restricted !== 0n) {
    for (const id of options.presentIds)
      if (!options.bannedIds.includes(id))
        change(id, OverwriteType.Member, JOIN, 0n);
  }
  for (const id of options.accessIds)
    change(id, OverwriteType.Member, JOIN, 0n);
  change(
    botId,
    OverwriteType.Member,
    PermissionsBitField.resolve(VOICE_BOT_PERMISSIONS),
    0n,
  );

  return [...overwrites.values()].filter(isUsed);
}

export function readOverwrites(
  channel: VoiceChannel | CategoryChannel,
): VoiceOverwrite[] {
  return channel.permissionOverwrites.cache.map((overwrite) => ({
    id: overwrite.id,
    type: overwrite.type,
    allow: overwrite.allow.bitfield,
    deny: overwrite.deny.bitfield,
  }));
}

export function hasSameOverwrites(
  a: VoiceOverwrite[],
  b: VoiceOverwrite[],
): boolean {
  const serialize = (overwrites: VoiceOverwrite[]) =>
    overwrites
      .filter(isUsed)
      .map(({ id, allow, deny }) => `${id}:${allow}:${deny}`)
      .sort()
      .join();
  return serialize(a) === serialize(b);
}

/** Bans aren't stored, a banned user is someone who can't connect to the channel. */
export function getBannedIds(channel: VoiceChannel): string[] {
  return readOverwrites(channel)
    .filter(
      ({ type, deny }) =>
        type === OverwriteType.Member && (deny & Connect) === Connect,
    )
    .map(({ id }) => id);
}

function isUsed({ allow, deny }: VoiceOverwrite): boolean {
  return allow !== 0n || deny !== 0n;
}
