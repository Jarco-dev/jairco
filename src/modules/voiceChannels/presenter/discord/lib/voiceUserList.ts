import {
  type AnySelectMenuInteraction,
  UserSelectMenuBuilder,
  type UserSelectMenuComponent,
  userMention,
} from "discord.js";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
/** Shows a list of users, that is changed by selecting other ones. */
export function buildVoiceUserListSelect(
  customId: string,
  placeholder: string,
  userIds: string[],
): UserSelectMenuBuilder {
  const max = VOICE_CHANNEL_RULES.MAX_MEMBERS_PER_ACCESS;
  return new UserSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder)
    .setMinValues(0)
    .setMaxValues(max)
    .setDefaultUsers(userIds.slice(0, max));
}

/** Compares with what the menu showed, so changes by others in the meantime are kept. */
export function getUserListChanges(i: AnySelectMenuInteraction): {
  addedIds: string[];
  removedIds: string[];
} {
  const { data } = i.component as UserSelectMenuComponent;
  const shown = (data.default_values ?? []).map(({ id }) => id);
  return {
    addedIds: i.values.filter((id) => !shown.includes(id)),
    removedIds: shown.filter((id) => !i.values.includes(id)),
  };
}

export function formatUserListChanges(
  addedIds: string[],
  removedIds: string[],
): string {
  return [
    ...addedIds.map((id) => `+${userMention(id)}`),
    ...removedIds.map((id) => `-${userMention(id)}`),
  ].join(" ");
}
