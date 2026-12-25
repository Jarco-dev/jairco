import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import { VoiceRenameState } from "@/modules/voiceChannels/presenter/discord/states/VoiceRenameState.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
/** Discord makes the bot wait when a channel is renamed too often, so that's prevented. */
@injectable()
export class VoiceRenameLimiter {
  constructor(
    @inject(StateService) private states: StateService,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  /** Returns null when the channel can be renamed now. */
  async getAvailableAt(channelId: string): Promise<Date | null> {
    const recent = await this.getRecent(channelId);
    const { MAX_RENAMES, RENAME_WINDOW_SECONDS } = VOICE_CHANNEL_RULES;
    if (recent.length < MAX_RENAMES) return null;
    return new Date(
      recent[recent.length - MAX_RENAMES] + RENAME_WINDOW_SECONDS * 1000,
    );
  }

  async record(channelId: string): Promise<ResultType<void, AppError>> {
    const renamedAt = [
      ...(await this.getRecent(channelId)),
      this.dates.now().getTime(),
    ];
    const saved = await this.states.set(
      VoiceRenameState,
      { renamedAt },
      channelId,
    );
    if (saved.isErr()) return errRes(saved.error);
    return okRes(undefined);
  }

  private async getRecent(channelId: string): Promise<number[]> {
    const state = await this.states.get(VoiceRenameState, channelId);
    if (state.isErr()) return [];
    const windowStart =
      this.dates.now().getTime() -
      VOICE_CHANNEL_RULES.RENAME_WINDOW_SECONDS * 1000;
    return state.value.data.renamedAt.filter((time) => time > windowStart);
  }
}
