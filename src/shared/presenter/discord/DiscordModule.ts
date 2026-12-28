import { ContainerModule } from "inversify";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { CommandRegistry } from "@/shared/presenter/discord/bootstrap/CommandRegistry.ts";
import { ComponentRegistry } from "@/shared/presenter/discord/bootstrap/ComponentRegistry.ts";
import { ContextMenuRegistry } from "@/shared/presenter/discord/bootstrap/ContextMenuRegistry.ts";
import { createDiscordClient } from "@/shared/presenter/discord/bootstrap/createDiscordClient.ts";
import { EventDispatcher } from "@/shared/presenter/discord/bootstrap/EventDispatcher.ts";
import { RestMetrics } from "@/shared/presenter/discord/bootstrap/RestMetrics.ts";
import { TaskScheduler } from "@/shared/presenter/discord/bootstrap/TaskScheduler.ts";
import { AboutCommand } from "@/shared/presenter/discord/commands/AboutCommand.ts";
import { BanCountCommand } from "@/shared/presenter/discord/commands/BanCountCommand.ts";
import { InviteCommand } from "@/shared/presenter/discord/commands/InviteCommand.ts";
import { PingCommand } from "@/shared/presenter/discord/commands/PingCommand.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { BotReadyEvent } from "@/shared/presenter/discord/events/BotReadyEvent.ts";
import { InteractionRouterEvent } from "@/shared/presenter/discord/events/InteractionRouterEvent.ts";
import { ShardDisconnectEvent } from "@/shared/presenter/discord/events/ShardDisconnectEvent.ts";
import { ShardReconnectingEvent } from "@/shared/presenter/discord/events/ShardReconnectingEvent.ts";
import { ShardResumeEvent } from "@/shared/presenter/discord/events/ShardResumeEvent.ts";
import { DiscordGuildsGauge } from "@/shared/presenter/discord/metrics/DiscordGuildsGauge.ts";
import { DiscordMembersGauge } from "@/shared/presenter/discord/metrics/DiscordMembersGauge.ts";
import {
  GatewayEvents,
  RateLimits,
  RestRequests,
} from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";
import { GatewayPingGauge } from "@/shared/presenter/discord/metrics/GatewayPingGauge.ts";
import { GatewayReadyGauge } from "@/shared/presenter/discord/metrics/GatewayReadyGauge.ts";
import {
  EventMetrics,
  InteractionMetrics,
  TaskMetrics,
} from "@/shared/presenter/discord/metrics/HandlerMetrics.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";
import { UpdateStatusTask } from "@/shared/presenter/discord/tasks/UpdateStatusTask.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const DiscordModule = new ContainerModule(({ bind }) => {
  // Services
  bind(DiscordDiTypes.Client).toConstantValue(createDiscordClient());
  bind(PermissionChecker).toSelf();
  bind(CommandRegistry).toSelf().inSingletonScope();
  bind(ContextMenuRegistry).toSelf().inSingletonScope();
  bind(ComponentRegistry).toSelf().inSingletonScope();
  bind(EventDispatcher).toSelf();
  bind(TaskScheduler).toSelf();
  bind(RestMetrics).toSelf();

  // Metrics
  for (const definition of [
    InteractionMetrics.total,
    InteractionMetrics.duration,
    EventMetrics.total,
    EventMetrics.duration,
    TaskMetrics.total,
    TaskMetrics.duration,
    RestRequests,
    RateLimits,
    GatewayEvents,
  ])
    bind(SharedDiTypes.Metric).toConstantValue(definition);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(DiscordGuildsGauge);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(DiscordMembersGauge);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(GatewayReadyGauge);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(GatewayPingGauge);

  // Events
  bind(DiscordDiTypes.Event).to(BotReadyEvent);
  bind(DiscordDiTypes.Event).to(InteractionRouterEvent);
  bind(DiscordDiTypes.Event).to(ShardDisconnectEvent);
  bind(DiscordDiTypes.Event).to(ShardReconnectingEvent);
  bind(DiscordDiTypes.Event).to(ShardResumeEvent);

  // Commands
  bind(DiscordDiTypes.Command).to(AboutCommand);
  bind(DiscordDiTypes.Command).to(BanCountCommand);
  bind(DiscordDiTypes.Command).to(InviteCommand);
  bind(DiscordDiTypes.Command).to(PingCommand);

  // Tasks
  bind(DiscordDiTypes.Task).to(UpdateStatusTask);
});
