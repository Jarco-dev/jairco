import {
  type ApplicationCommandDataResolvable,
  type AutocompleteInteraction,
  type ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";
import { inject, injectable, multiInject } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { getCommandsConfig } from "@/shared/presenter/discord/bootstrap/commandsConfig.ts";
import type { AnyCommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getCommandPath } from "@/shared/presenter/discord/lib/getCommandPath.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { AppErrorMessage } from "@/shared/presenter/discord/messages/shared/AppErrorMessage.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
import { InteractionMetrics } from "@/shared/presenter/discord/metrics/HandlerMetrics.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

type CommandClass<T extends AnyCommandHandler = AnyCommandHandler> = new (
  ...args: never[]
) => T;

@injectable()
export class CommandRegistry {
  private readonly instanceByCons: Map<CommandClass, AnyCommandHandler>;
  private readonly byPath: Map<string, AnyCommandHandler>;

  constructor(
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @multiInject(DiTypes.discord.Command) commands: AnyCommandHandler[],
  ) {
    this.instanceByCons = new Map(
      commands.map((command) => [command.constructor as CommandClass, command]),
    );
    this.byPath = this.buildRouteMap();

    this.logger.info(
      `[CommandRegistry] Registered ${this.byPath.size} commands using ${commands.length} handlers`,
    );
  }

  has(path: string): boolean {
    return this.byPath.has(path);
  }

  async dispatchInteractionEvent(
    i: ChatInputCommandInteraction | AutocompleteInteraction,
  ): Promise<ResultType<void, AppError>> {
    const path = getCommandPath(i);
    const command = this.byPath.get(path);
    if (!command) {
      return errRes(
        AppError.notFound(
          "[CommandRegistry] Command not found in interaction dispatcher",
          { path },
        ),
      );
    }

    if (i.inGuild()) {
      const hasPerms = await this.permissions.check(
        i,
        command.getPermissions(),
      );
      if (hasPerms.isErr()) {
        if (i.isChatInputCommand()) await this.replyError(i, hasPerms.error);
        return errRes(hasPerms.error);
      }

      if (!hasPerms.value) {
        const error = AppError.unauthorized("User is missing permissions");
        if (i.isChatInputCommand()) await this.replyError(i, error);
        return errRes(error);
      }
    } else if (command.getGuildOnly()) {
      const error = AppError.unauthorized(
        "Command unavailable outside of servers",
      );

      if (i.isChatInputCommand()) {
        const t = this.translator.forLocale(resolveLocale(i));
        i.reply(
          new StatusMessage(
            t,
            StatusMessageType.Error,
            "shared.guildOnlyError",
          ).build(),
        );
      }

      return errRes(error);
    }

    this.logger.verbose(
      `[CommandRegistry] Running "/${path}" command using "${command.getBuilder().name}" handler`,
    );
    if (i.isChatInputCommand()) {
      const result = await command.handle(i);
      if (result.isErr() && !i.replied && !i.deferred) {
        await this.replyError(i, result.error);
      }
      return result;
    }
    return command.handleAutoComplete(i);
  }

  private async replyError(
    i: ChatInputCommandInteraction,
    error: AppError,
  ): Promise<void> {
    const t = this.translator.forLocale(resolveLocale(i));
    await i.reply({
      ...new AppErrorMessage(t, error).build(),
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
  }

  private resolve<T extends AnyCommandHandler>(command: CommandClass<T>): T {
    const instance = this.instanceByCons.get(command);
    if (!instance) {
      throw new Error(
        `[CommandRegistry] No handler bound for ${command.name}. Bind it to DiscordDiTypes.Command`,
      );
    }
    return instance as T;
  }

  private buildRouteMap(): Map<string, AnyCommandHandler> {
    const map = new Map<string, AnyCommandHandler>();

    const register = (prefix: string[], subCommand: CommandClass): void => {
      const instance = this.resolve(subCommand);
      if (!instance.getEnabled()) return;

      const path = [...prefix, instance.getBuilder().name].join(" ");
      map.set(path, instance);
      this.metrics.prepare(InteractionMetrics.total, {
        type: "command",
        name: path,
      });
      this.logger.verbose(`[CommandRegistry] Registered command: /${path}`);
    };

    for (const command of getCommandsConfig(this.translator)) {
      if ("command" in command) {
        register([], command.command);
        continue;
      }

      if ("subcommands" in command) {
        for (const subCommand of command.subcommands) {
          register([command.builder.name], subCommand);
        }
      }

      if ("groups" in command) {
        for (const group of command.groups) {
          for (const subCommand of group.subcommands) {
            register([command.builder.name, group.builder.name], subCommand);
          }
        }
      }
    }

    return map;
  }

  getDeployPayload(): ApplicationCommandDataResolvable[] {
    const payload: ApplicationCommandDataResolvable[] = [];

    for (const command of getCommandsConfig(this.translator)) {
      if ("command" in command) {
        const instance = this.resolve(command.command);
        if (instance.getEnabled()) payload.push(instance.getBuilder());
        continue;
      }

      const builder = command.builder;

      if ("subcommands" in command) {
        command.subcommands
          .map((subCommand) => {
            const instance = this.resolve(subCommand);
            if (!instance.getEnabled()) return null;
            return instance.getBuilder();
          })
          .filter((subCommand) => subCommand !== null)
          .forEach((subCommand) => {
            builder.addSubcommand(subCommand);
          });
      }

      if ("groups" in command) {
        for (const group of command.groups) {
          const groupBuilder = group.builder;
          group.subcommands
            .map((subCommand) => {
              const instance = this.resolve(subCommand);
              if (!instance.getEnabled()) return null;
              return instance.getBuilder();
            })
            .filter((subCommand) => subCommand !== null)
            .forEach((subCommand) => {
              groupBuilder.addSubcommand(subCommand);
            });
          builder.addSubcommandGroup(groupBuilder);
        }
      }

      payload.push(builder);
    }

    return payload;
  }
}
