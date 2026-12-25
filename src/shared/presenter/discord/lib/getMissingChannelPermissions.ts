import type { Guild, PermissionsString } from "discord.js";

export async function getMissingChannelPermissions(
  guild: Guild,
  channelId: string,
  required: PermissionsString[],
): Promise<PermissionsString[]> {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (!channel) return required;

  const permissions = channel.permissionsFor(await guild.members.fetchMe());
  return required.filter((permission) => !permissions.has(permission));
}
