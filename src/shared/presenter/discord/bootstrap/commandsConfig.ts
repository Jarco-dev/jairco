import { SlashCommandBuilder } from "discord.js";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { PingCommand } from "@/shared/presenter/discord/commands/PingCommand.ts";
import type { CommandsConfig } from "@/shared/presenter/discord/interfaces/CommandsConfig.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";

export function getCommandsConfig(translator: Translator): CommandsConfig {
  const { t, tAll } = getBuilderTranslator(translator, "commandsConfig");

  return [
    {
      builder: new SlashCommandBuilder()
        .setName(t("utils.name"))
        .setNameLocalizations(tAll("utils.name"))
        .setDescription(t("utils.description"))
        .setDescriptionLocalizations(tAll("utils.description")),
      subcommands: [PingCommand],
    },
  ];
}
