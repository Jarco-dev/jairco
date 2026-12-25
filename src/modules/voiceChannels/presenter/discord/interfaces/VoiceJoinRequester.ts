import type {
  AnySelectMenuInteraction,
  ButtonInteraction,
  ChatInputCommandInteraction,
} from "discord.js";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
export type VoiceRequestAnswer = "accept" | "deny" | "ban";

export interface VoiceJoinRequester {
  open(
    i: ChatInputCommandInteraction<"cached">,
  ): Promise<ResultType<void, AppError>>;
  request(
    i: AnySelectMenuInteraction<"cached">,
    channelId: string,
  ): Promise<ResultType<void, AppError>>;
  answer(
    i: ButtonInteraction<"cached">,
    stateId: string | undefined,
    answer: VoiceRequestAnswer,
  ): Promise<ResultType<void, AppError>>;
}
