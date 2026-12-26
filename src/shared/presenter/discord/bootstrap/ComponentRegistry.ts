import {
  type AnySelectMenuInteraction,
  type ButtonInteraction,
  MessageFlags,
  type ModalSubmitInteraction,
} from "discord.js";
import { inject, injectable, multiInject, optional } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type {
  AnyComponentHandler,
  ComponentInteraction,
  ComponentKind,
} from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { AppErrorMessage } from "@/shared/presenter/discord/messages/shared/AppErrorMessage.ts";
import { InteractionMetrics } from "@/shared/presenter/discord/metrics/HandlerMetrics.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

@injectable()
export class ComponentRegistry {
  private readonly byName: Map<string, AnyComponentHandler>;

  constructor(
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @multiInject(DiTypes.discord.Component)
    @optional()
    handlers: AnyComponentHandler[] = [],
  ) {
    this.byName = new Map();

    for (const handler of handlers) {
      if (!handler.getEnabled()) continue;

      if (this.byName.has(handler.name)) {
        throw new Error(
          `[ComponentRegistry] Duplicate ${handler.kind} component "${handler.name}"`,
        );
      }

      this.byName.set(handler.name, handler);
      this.metrics.prepare(InteractionMetrics.total, {
        type: handler.kind,
        name: handler.name,
      });
      this.logger.verbose(
        `[ComponentRegistry] Registered ${handler.kind} component: ${handler.name}`,
      );
    }

    this.logger.info(
      `[ComponentRegistry] Registered ${this.byName.size} component(s)`,
    );
  }

  has(name: string): boolean {
    return this.byName.has(name);
  }

  async dispatchInteractionEvent(
    i: ButtonInteraction | AnySelectMenuInteraction | ModalSubmitInteraction,
  ): Promise<ResultType<void, AppError>> {
    const customId = CustomId.decode(i.customId);
    const handler = this.byName.get(customId.name);
    if (!handler || handler.kind !== this.getKind(i)) {
      return errRes(
        AppError.notFound(
          "[ComponentRegistry] Component not found in interaction dispatcher",
          { customId: i.customId, name: customId.name },
        ),
      );
    }

    if (handler.getUseState() && !customId.stateId) {
      const error = AppError.validation("Stateful component is missing state", {
        customId: i.customId,
        name: customId.name,
        stateId: customId.stateId,
      });
      await this.replyError(i, error);
      return errRes(error);
    }

    if (i.inGuild()) {
      const hasPerms = await this.permissions.check(
        i,
        handler.getPermissions(),
      );
      if (hasPerms.isErr()) {
        await this.replyError(i, hasPerms.error);
        return errRes(hasPerms.error);
      }

      if (!hasPerms.value) {
        const error = AppError.unauthorized("User is missing permissions");
        await this.replyError(i, error);
        return errRes(error);
      }
    }

    this.logger.verbose(
      `[ComponentRegistry] Running "${handler.name}" ${handler.kind} component`,
    );
    const result = await handler.handle(i, customId.stateId);
    if (result.isErr() && !i.replied && !i.deferred) {
      await this.replyError(i, result.error);
    }
    return result;
  }

  private async replyError(
    i: ComponentInteraction,
    error: AppError,
  ): Promise<void> {
    const t = this.translator.forLocale(resolveLocale(i));
    const message = new AppErrorMessage(t, error).build();
    await i.reply({
      ...message,
      flags: [...(message.flags ?? []), MessageFlags.Ephemeral],
    });
  }

  getKind(i: ComponentInteraction): ComponentKind {
    if (i.isButton()) return "button";
    if (i.isModalSubmit()) return "modal";
    return "selectMenu";
  }
}
