import { SlashCommandBuilder } from "discord.js";
import { OpenCalendarCommand } from "@/modules/calendar/presenter/discord/commands/OpenCalendarCommand.ts";
import { OpenCountingCommand } from "@/modules/counting/presenter/discord/commands/OpenCountingCommand.ts";
import { AddCringeCommand } from "@/modules/cringe/presenter/discord/commands/AddCringeCommand.ts";
import { OpenCringeCommand } from "@/modules/cringe/presenter/discord/commands/OpenCringeCommand.ts";
import { SettingsGuiCommand } from "@/modules/settings/presenter/discord/commands/SettingsGuiCommand.ts";
import { OpenVoiceDashboardCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceDashboardCommand.ts";
import { OpenVoiceHelpCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceHelpCommand.ts";
import { OpenVoiceLogsCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceLogsCommand.ts";
import { RequestVoiceCommand } from "@/modules/voiceChannels/presenter/discord/commands/RequestVoiceCommand.ts";
import { OpenWordSnakeCommand } from "@/modules/wordSnake/presenter/discord/commands/OpenWordSnakeCommand.ts";
import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AboutCommand } from "@/shared/presenter/discord/commands/AboutCommand.ts";
import { BanCountCommand } from "@/shared/presenter/discord/commands/BanCountCommand.ts";
import { InviteCommand } from "@/shared/presenter/discord/commands/InviteCommand.ts";
import { PingCommand } from "@/shared/presenter/discord/commands/PingCommand.ts";
import type { CommandsConfig } from "@/shared/presenter/discord/interfaces/CommandsConfig.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";

export function getCommandsConfig(translator: Translator): CommandsConfig {
  const { t, tAll } = getBuilderTranslator(translator, "commandsConfig");
  const getBuilder = (key: keyof TranslationCatalog["commandsConfig"]) =>
    new SlashCommandBuilder()
      .setName(t(`${key}.name`))
      .setNameLocalizations(tAll(`${key}.name`))
      .setDescription(t(`${key}.description`))
      .setDescriptionLocalizations(tAll(`${key}.description`));

  return [
    { command: AboutCommand },
    { command: BanCountCommand },
    { command: InviteCommand },
    { command: PingCommand },
    { builder: getBuilder("settings"), subcommands: [SettingsGuiCommand] },
    { builder: getBuilder("counting"), subcommands: [OpenCountingCommand] },
    { builder: getBuilder("wordSnake"), subcommands: [OpenWordSnakeCommand] },
    {
      builder: getBuilder("cringe"),
      subcommands: [OpenCringeCommand, AddCringeCommand],
    },
    { builder: getBuilder("calendar"), subcommands: [OpenCalendarCommand] },
    {
      builder: getBuilder("voice"),
      subcommands: [
        OpenVoiceDashboardCommand,
        RequestVoiceCommand,
        OpenVoiceLogsCommand,
        OpenVoiceHelpCommand,
      ],
    },
  ];
}
