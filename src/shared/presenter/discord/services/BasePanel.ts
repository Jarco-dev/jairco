import {
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type Interaction,
  MessageFlags,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  State,
  StateDefinition,
} from "@/shared/application/interfaces/State.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import type {
  Panel,
  PanelData,
} from "@/shared/presenter/discord/interfaces/Panel.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export abstract class BasePanel<TData extends PanelData>
  implements Panel<TData>
{
  protected abstract readonly definition: StateDefinition<TData>;
  protected readonly ephemeral: boolean = false;

  constructor(
    @inject(StateService) protected states: StateService,
    @inject(DiTypes.shared.Translator) protected translator: Translator,
  ) {}

  protected abstract render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<TData>,
  ): Promise<ResultType<MessageResponse, AppError>>;

  async open(
    i: ChatInputCommandInteraction | ButtonInteraction,
    data: TData,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.states.set(this.definition, data);
    if (state.isErr()) return errRes(state.error);
    const message = await this.render(i, this.getTranslator(i), state.value);
    if (message.isErr()) return errRes(message.error);

    await i.reply({
      ...message.value,
      flags: this.ephemeral
        ? [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral]
        : [MessageFlags.IsComponentsV2],
    });
    return okRes(undefined);
  }

  async getState(
    i: ComponentInteraction,
    stateId: string | undefined,
  ): Promise<ResultType<State<TData>, AppError>> {
    const state = await this.states.get(this.definition, stateId);
    if (state.isErr()) return errRes(state.error);

    if (state.value.data.ownerId !== i.user.id) {
      await replyStatus(
        i,
        this.getTranslator(i),
        StatusMessageType.Error,
        "shared.notYourPanel",
      );
      return errRes(AppError.unauthorized("Panel was opened by someone else"));
    }
    return state;
  }

  async update(
    i: ComponentInteraction,
    stateId: string | undefined,
    changes: Partial<TData> = {},
  ): Promise<ResultType<void, AppError>> {
    const current = await this.getState(i, stateId);
    if (current.isErr()) return errRes(current.error);
    const state = await this.states.update(this.definition, current.value, {
      ...current.value.data,
      ...changes,
    });
    if (state.isErr()) return errRes(state.error);
    const message = await this.render(i, this.getTranslator(i), state.value);
    if (message.isErr()) return errRes(message.error);

    if (i.isModalSubmit()) {
      if (!i.isFromMessage())
        return errRes(AppError.validation("Modal wasn't opened from a panel"));
      await i.update(message.value);
    } else {
      await i.update(message.value);
    }
    return okRes(undefined);
  }

  private getTranslator(i: Interaction): LocaleTranslator {
    return this.translator.forLocale(resolveLocale(i));
  }
}
