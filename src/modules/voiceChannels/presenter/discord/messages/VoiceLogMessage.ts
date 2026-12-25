import { ContainerBuilder, MessageFlags } from "discord.js";
import { VoiceLogNextPageButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogNextPageButton.ts";
import { VoiceLogPageSelectButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogPageSelectButton.ts";
import { VoiceLogPreviousPageButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogPreviousPageButton.ts";
import type { VoiceLogPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

const PAGE_LINES = 10;
/** Leaves room for the note, Discord allows 4000 characters in a message. */
const PAGE_CHARACTERS = 3500;

/** Doesn't update, so it shows until when the logs go. */
export class VoiceLogMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<VoiceLogPanelData>,
    /** From new to old. */
    private readonly lines: string[],
  ) {}

  build(): MessageResponse {
    const { t } = this;
    const { id, data } = this.state;
    const pages = this.getPages();
    const { page, pageCount } = paginate(data.page, pages.length, 1);
    const logs = pages[page]?.join("\n") ?? t.get("messages.voice.noLogs");
    const note = t.get("messages.voice.logsUntil", {
      time: formatDate(new Date(data.openedAt), "t"),
    });

    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) => c.setContent(`${logs}\n-# ${note}`));
    if (pageCount > 1) {
      container.addActionRowComponents(
        PageButton.buildRow(
          {
            previous: VoiceLogPreviousPageButton.NAME,
            select: VoiceLogPageSelectButton.NAME,
            next: VoiceLogNextPageButton.NAME,
          },
          id,
          page,
          pageCount,
        ),
      );
    }
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }

  /** Lines that mention a lot of people are long, so those pages have less lines. */
  private getPages(): string[][] {
    const pages: string[][] = [];
    for (const line of this.lines) {
      const page = pages.at(-1);
      const isFull =
        !page ||
        page.length >= PAGE_LINES ||
        [...page, line].join("\n").length > PAGE_CHARACTERS;
      if (isFull) pages.push([line]);
      else page.push(line);
    }
    return pages;
  }
}
