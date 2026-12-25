import type {
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandGroupBuilder,
} from "discord.js";
import type { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";

export type SubCommand = new (...args: never[]) => CommandHandler;

export type RootCommand = new (
  ...args: never[]
) => CommandHandler<SlashCommandOptionsOnlyBuilder>;

export interface CommandWithoutSubCommands {
  command: RootCommand;
}

export interface CommandWithSubCommands {
  builder: SlashCommandBuilder;
  subcommands: SubCommand[];
}

export interface CommandWithGroups {
  builder: SlashCommandBuilder;
  groups: {
    builder: SlashCommandSubcommandGroupBuilder;
    subcommands: SubCommand[];
  }[];
}

export type CommandWithGroupsAndSubCommands = CommandWithSubCommands &
  CommandWithGroups;

export type CommandTreeNode =
  | CommandWithoutSubCommands
  | CommandWithSubCommands
  | CommandWithGroups
  | CommandWithGroupsAndSubCommands;

export type CommandsConfig = CommandTreeNode[];
