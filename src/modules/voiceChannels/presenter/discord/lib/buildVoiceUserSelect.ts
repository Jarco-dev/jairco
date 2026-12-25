import { StringSelectMenuBuilder, UserSelectMenuBuilder } from "discord.js";
export interface VoiceUserOption {
  id: string;
  name: string;
}

export type VoiceUserSelectBuilder =
  StringSelectMenuBuilder | UserSelectMenuBuilder;

const OPTION_LIMIT = 25;

/** Lists the given users, or everyone in the server when there are too many. */
export function buildVoiceUserSelect(
  customId: string,
  placeholder: string,
  users: VoiceUserOption[],
): VoiceUserSelectBuilder {
  if (users.length === 0 || users.length > OPTION_LIMIT) {
    return new UserSelectMenuBuilder()
      .setCustomId(customId)
      .setPlaceholder(placeholder);
  }
  return new StringSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder)
    .addOptions(users.map(({ id, name }) => ({ label: name, value: id })));
}
