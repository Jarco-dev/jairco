import { Client, GatewayIntentBits, Partials } from "discord.js";

export function createDiscordClient() {
  return new Client({
    // Messages contain user input, so only ping when a message explicitly allows it
    allowedMentions: { parse: [] },
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMessageReactions,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildVoiceStates,
    ],
    // Without this, members who aren't cached don't trigger guildMemberRemove
    partials: [Partials.GuildMember],
  });
}
