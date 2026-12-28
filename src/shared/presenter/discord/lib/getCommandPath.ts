import type {
  AutocompleteInteraction,
  ChatInputCommandInteraction,
} from "discord.js";

/** The full name without the slash, for example "settings overview". */
export function getCommandPath(
  i: ChatInputCommandInteraction | AutocompleteInteraction,
): string {
  const group = i.options.getSubcommandGroup(false);
  const sub = i.options.getSubcommand(false);
  return [i.commandName, group, sub].filter(Boolean).join(" ");
}
