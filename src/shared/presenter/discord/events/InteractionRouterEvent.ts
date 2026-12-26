import type { Interaction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import { trackRun } from "@/shared/application/metrics/trackRun.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandRegistry } from "@/shared/presenter/discord/bootstrap/CommandRegistry.ts";
import { ComponentRegistry } from "@/shared/presenter/discord/bootstrap/ComponentRegistry.ts";
import { ContextMenuRegistry } from "@/shared/presenter/discord/bootstrap/ContextMenuRegistry.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { getCommandPath } from "@/shared/presenter/discord/lib/getCommandPath.ts";
import {
  type InteractionLabels,
  InteractionMetrics,
} from "@/shared/presenter/discord/metrics/HandlerMetrics.ts";

@injectable()
export class InteractionRouterEvent extends EventHandler<"interactionCreate"> {
  readonly event = "interactionCreate" as const;

  constructor(
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @inject(CommandRegistry) private commandRegistry: CommandRegistry,
    @inject(ContextMenuRegistry)
    private contextMenuRegistry: ContextMenuRegistry,
    @inject(ComponentRegistry) private componentRegistry: ComponentRegistry,
  ) {
    super();
  }

  handle(i: Interaction): MaybePromise<ResultType<void, AppError>> {
    const labels = this.getLabels(i);
    if (!labels) return okRes(undefined);
    return trackRun(this.metrics, InteractionMetrics, labels, () =>
      this.dispatch(i),
    );
  }

  private dispatch(i: Interaction): MaybePromise<ResultType<void, AppError>> {
    if (i.isChatInputCommand() || i.isAutocomplete()) {
      return this.commandRegistry.dispatchInteractionEvent(i);
    }

    if (i.isUserContextMenuCommand() || i.isMessageContextMenuCommand()) {
      return this.contextMenuRegistry.dispatchInteractionEvent(i);
    }

    if (i.isButton() || i.isAnySelectMenu() || i.isModalSubmit()) {
      return this.componentRegistry.dispatchInteractionEvent(i);
    }

    return okRes(undefined);
  }

  /** Names that don't exist (anymore) are grouped, so they can't create endless series. */
  private getLabels(i: Interaction): InteractionLabels | null {
    if (i.isChatInputCommand() || i.isAutocomplete()) {
      const path = getCommandPath(i);
      return {
        type: i.isAutocomplete() ? "autocomplete" : "command",
        name: this.commandRegistry.has(path) ? path : "unknown",
      };
    }

    if (i.isUserContextMenuCommand() || i.isMessageContextMenuCommand()) {
      const isKnown = this.contextMenuRegistry.has(
        i.commandType,
        i.commandName,
      );
      return { type: "contextMenu", name: isKnown ? i.commandName : "unknown" };
    }

    if (i.isButton() || i.isAnySelectMenu() || i.isModalSubmit()) {
      const { name } = CustomId.decode(i.customId);
      return {
        type: this.componentRegistry.getKind(i),
        name: this.componentRegistry.has(name) ? name : "unknown",
      };
    }

    return null;
  }
}
