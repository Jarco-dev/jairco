import type { VoiceChannel } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { VoiceLogState } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogState.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";
import type {
  TranslationParams,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";

type VoiceLogEvent = keyof TranslationCatalog["messages"]["voiceLog"];

/** Keeps the log lines of each channel, people can view them with a command. */
@injectable()
export class VoiceChannelLogger {
  private readonly queue = new KeyedQueue();

  constructor(
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(StateService) private states: StateService,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async log(
    channel: VoiceChannel,
    event: VoiceLogEvent,
    params: TranslationParams,
  ): Promise<void> {
    const time = formatDate(this.dates.now(), "t");
    const settings = await this.getSettings.execute({
      guildId: channel.guild.id,
    });
    if (settings.isErr()) return;
    const isPresence = event === "joined" || event === "left";
    const { logPresence, logActions } = settings.value;
    if (!(isPresence ? logPresence : logActions)) return;

    const t = this.translator.forLocale(resolveLocale(channel.guild));
    const line = `${time} ${t.get(`messages.voiceLog.${event}`, params)}`;
    await this.queue.run(channel.id, async () => {
      const lines = [...(await this.getLines(channel.id)), line];
      await this.states.set(VoiceLogState, { lines }, channel.id);
    });
  }

  /** For channels that no longer exist. */
  forget(channelId: string): Promise<void> {
    return this.queue.run(channelId, async () => {
      const state = await this.states.get(VoiceLogState, channelId);
      if (state.isOk()) await this.states.consume(VoiceLogState, state.value);
    });
  }

  /** From old to new. */
  async getLines(channelId: string): Promise<string[]> {
    const state = await this.states.get(VoiceLogState, channelId);
    return state.isOk() ? state.value.data.lines : [];
  }
}
