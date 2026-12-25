import { CalendarDiTypes } from "@/modules/calendar/CalendarDiTypes.ts";
import { ChannelDiTypes } from "@/modules/channels/ChannelDiTypes.ts";
import { CountingDiTypes } from "@/modules/counting/CountingDiTypes.ts";
import { CringeDiTypes } from "@/modules/cringe/CringeDiTypes.ts";
import { GroupDiTypes } from "@/modules/groups/GroupDiTypes.ts";
import { GuildDiTypes } from "@/modules/guilds/GuildDiTypes.ts";
import { ReminderDiTypes } from "@/modules/reminders/ReminderDiTypes.ts";
import { SettingsDiTypes } from "@/modules/settings/SettingsDiTypes.ts";
import { UserDiTypes } from "@/modules/users/UserDiTypes.ts";
import { VoiceChannelDiTypes } from "@/modules/voiceChannels/VoiceChannelDiTypes.ts";
import { WelcomeDiTypes } from "@/modules/welcome/WelcomeDiTypes.ts";
import { WordSnakeDiTypes } from "@/modules/wordSnake/WordSnakeDiTypes.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const DiTypes = {
  shared: SharedDiTypes,
  users: UserDiTypes,
  guild: GuildDiTypes,
  groups: GroupDiTypes,
  counting: CountingDiTypes,
  wordSnake: WordSnakeDiTypes,
  cringe: CringeDiTypes,
  welcome: WelcomeDiTypes,
  calendar: CalendarDiTypes,
  reminders: ReminderDiTypes,
  channels: ChannelDiTypes,
  voiceChannels: VoiceChannelDiTypes,
  settings: SettingsDiTypes,
  discord: DiscordDiTypes,
} as const;
