import { type Bind, ContainerModule, type Newable } from "inversify";
import { CommandRegistry } from "@/shared/presenter/discord/bootstrap/CommandRegistry.ts";
import { ComponentRegistry } from "@/shared/presenter/discord/bootstrap/ComponentRegistry.ts";
import { ContextMenuRegistry } from "@/shared/presenter/discord/bootstrap/ContextMenuRegistry.ts";
import { createDiscordClient } from "@/shared/presenter/discord/bootstrap/createDiscordClient.ts";
import { EventDispatcher } from "@/shared/presenter/discord/bootstrap/EventDispatcher.ts";
import { PingCommand } from "@/shared/presenter/discord/commands/PingCommand.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { BotReadyEvent } from "@/shared/presenter/discord/events/BotReadyEvent.ts";
import { InteractionRouterEvent } from "@/shared/presenter/discord/events/InteractionRouterEvent.ts";
import type { AnyComponentHandler } from "@/shared/presenter/discord/interfaces/ComponentHandler.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

const bindComponent = <T extends AnyComponentHandler>(
  bind: Bind,
  component: Newable<T>,
) => {
  bind(component).toSelf();
  bind(DiscordDiTypes.Component).toService(component);
};

export const DiscordModule = new ContainerModule(({ bind }) => {
  // Services
  bind(DiscordDiTypes.Client).toConstantValue(createDiscordClient());
  bind(PermissionChecker).toSelf();
  bind(CommandRegistry).toSelf().inSingletonScope();
  bind(ContextMenuRegistry).toSelf().inSingletonScope();
  bind(ComponentRegistry).toSelf().inSingletonScope();
  bind(EventDispatcher).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(BotReadyEvent);
  bind(DiscordDiTypes.Event).to(InteractionRouterEvent);

  // Commands
  bind(DiscordDiTypes.Command).to(PingCommand);

  // Context menus

  // Components
});
