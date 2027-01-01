import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
} from "discord.js";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";

export interface PanelData {
  ownerId: string;
}

/** A message that is re-rendered from its state after every interaction. */
export interface Panel<TData extends PanelData> {
  open(
    i: ChatInputCommandInteraction | ButtonInteraction,
    data: TData,
  ): Promise<ResultType<void, AppError>>;
  /** Also replies and returns an error when someone else opened the panel. */
  getState(
    i: ComponentInteraction,
    stateId: string | undefined,
  ): Promise<ResultType<State<TData>, AppError>>;
  update(
    i: ComponentInteraction,
    stateId: string | undefined,
    changes?: Partial<TData>,
  ): Promise<ResultType<void, AppError>>;
}
