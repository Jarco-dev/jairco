import { Container } from "inversify";
import { CalendarModule } from "@/modules/calendar/CalendarModule.ts";
import { ChannelModule } from "@/modules/channels/ChannelModule.ts";
import { CountingModule } from "@/modules/counting/CountingModule.ts";
import { CringeModule } from "@/modules/cringe/CringeModule.ts";
import { GroupModule } from "@/modules/groups/GroupModule.ts";
import { GuildModule } from "@/modules/guilds/GuildModule.ts";
import { ReminderModule } from "@/modules/reminders/ReminderModule.ts";
import { SettingsModule } from "@/modules/settings/SettingsModule.ts";
import { UserModule } from "@/modules/users/UserModule.ts";
import { VoiceChannelModule } from "@/modules/voiceChannels/VoiceChannelModule.ts";
import { WelcomeModule } from "@/modules/welcome/WelcomeModule.ts";
import { WordSnakeModule } from "@/modules/wordSnake/WordSnakeModule.ts";
import { DiscordModule } from "@/shared/presenter/discord/DiscordModule.ts";
import { SharedModule } from "@/shared/SharedModule.ts";

export const container = new Container({ defaultScope: "Singleton" });

container.load(
  SharedModule,
  UserModule,
  GuildModule,
  GroupModule,
  CountingModule,
  WordSnakeModule,
  CringeModule,
  WelcomeModule,
  CalendarModule,
  ReminderModule,
  ChannelModule,
  VoiceChannelModule,
  SettingsModule,
  DiscordModule,
);
