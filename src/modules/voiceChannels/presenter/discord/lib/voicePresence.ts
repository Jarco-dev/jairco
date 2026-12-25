import type { VoiceChannel } from "discord.js";
/** Everyone in the call, including bots. */
export function getPresentIds(channel: VoiceChannel): string[] {
  return [
    ...channel.guild.voiceStates.cache
      .filter((state) => state.channelId === channel.id)
      .keys(),
  ];
}

/** Members that can't be fetched count as human, so their channel isn't deleted. */
export async function getHumanIds(channel: VoiceChannel): Promise<string[]> {
  const { members } = channel.guild;
  const users = await Promise.all(
    getPresentIds(channel).map(async (id) => ({
      id,
      member: await members.fetch(id).catch(() => null),
    })),
  );
  return users.filter((user) => !user.member?.user.bot).map((user) => user.id);
}
