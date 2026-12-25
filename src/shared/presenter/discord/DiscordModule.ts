import { ContainerModule } from "inversify";
import { CommandRegistry } from "@/shared/presenter/discord/bootstrap/CommandRegistry.ts";
import { ComponentRegistry } from "@/shared/presenter/discord/bootstrap/ComponentRegistry.ts";
import { ContextMenuRegistry } from "@/shared/presenter/discord/bootstrap/ContextMenuRegistry.ts";
import { createDiscordClient } from "@/shared/presenter/discord/bootstrap/createDiscordClient.ts";
import { EventDispatcher } from "@/shared/presenter/discord/bootstrap/EventDispatcher.ts";
import { TaskScheduler } from "@/shared/presenter/discord/bootstrap/TaskScheduler.ts";
import { AboutCommand } from "@/shared/presenter/discord/commands/AboutCommand.ts";
import { BanCountCommand } from "@/shared/presenter/discord/commands/BanCountCommand.ts";
import { InviteCommand } from "@/shared/presenter/discord/commands/InviteCommand.ts";
import { PingCommand } from "@/shared/presenter/discord/commands/PingCommand.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { BotReadyEvent } from "@/shared/presenter/discord/events/BotReadyEvent.ts";
import { InteractionRouterEvent } from "@/shared/presenter/discord/events/InteractionRouterEvent.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";
import { UpdateStatusTask } from "@/shared/presenter/discord/tasks/UpdateStatusTask.ts";

export const DiscordModule = new ContainerModule(({ bind }) => {
  // Services
  bind(DiscordDiTypes.Client).toConstantValue(createDiscordClient());
  bind(PermissionChecker).toSelf();
  bind(CommandRegistry).toSelf().inSingletonScope();
  bind(ContextMenuRegistry).toSelf().inSingletonScope();
  bind(ComponentRegistry).toSelf().inSingletonScope();
  bind(EventDispatcher).toSelf();
  bind(TaskScheduler).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(BotReadyEvent);
  bind(DiscordDiTypes.Event).to(InteractionRouterEvent);

  // Commands
  bind(DiscordDiTypes.Command).to(AboutCommand);
  bind(DiscordDiTypes.Command).to(BanCountCommand);
  bind(DiscordDiTypes.Command).to(InviteCommand);
  bind(DiscordDiTypes.Command).to(PingCommand);

  // Tasks
  bind(DiscordDiTypes.Task).to(UpdateStatusTask);
});
