import type { MessageActionRowComponentBuilder } from "discord.js";
import { ActionRowBuilder, userMention } from "discord.js";
import type {
  CountingLeaderboardEntry,
  CountingUserStats,
  GetCountingStatisticsOutput,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingLeaderboardType } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";
import { CountingNextPageButton } from "@/modules/counting/presenter/discord/components/CountingNextPageButton.ts";
import { CountingPageSelectButton } from "@/modules/counting/presenter/discord/components/CountingPageSelectButton.ts";
import { CountingPreviousPageButton } from "@/modules/counting/presenter/discord/components/CountingPreviousPageButton.ts";
import { CountingUserSelect } from "@/modules/counting/presenter/discord/components/CountingUserSelect.ts";
import { CountingViewSelect } from "@/modules/counting/presenter/discord/components/CountingViewSelect.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { buildLeaderboard } from "@/shared/presenter/discord/lib/buildLeaderboard.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

export type CountingPanelContent =
  | { type: "statistics"; statistics: GetCountingStatisticsOutput }
  | { type: "user"; userId: string; stats: CountingUserStats }
  | {
      type: "leaderboard";
      leaderboard: CountingLeaderboardType;
      entries: Page<CountingLeaderboardEntry>;
    };

export class CountingPanelMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<CountingPanelData>,
    private readonly content: CountingPanelContent,
  ) {}

  build(): MessageResponse {
    const { id, data } = this.state;
    const rows: ActionRowBuilder<MessageActionRowComponentBuilder>[] = [
      new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
        CountingViewSelect.build(this.t, id, data.view),
      ),
      new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
        CountingUserSelect.build(this.t, id, data.userId),
      ),
    ];
    if (
      this.content.type === "leaderboard" &&
      this.content.entries.pageCount > 1
    ) {
      rows.unshift(
        PageButton.buildRow(
          {
            previous: CountingPreviousPageButton.NAME,
            select: CountingPageSelectButton.NAME,
            next: CountingNextPageButton.NAME,
          },
          id,
          this.content.entries.page,
          this.content.entries.pageCount,
        ),
      );
    }

    return new PanelMessage({
      title: `🔢 ${this.t.get("messages.counting.title")}`,
      ...this.getText(),
      rows,
    }).build();
  }

  private getText(): { heading: string; body: string } {
    switch (this.content.type) {
      case "statistics":
        return {
          heading: this.t.get("messages.counting.statistics.title"),
          body: this.t.get("messages.counting.statistics.description", {
            ...this.content.statistics,
          }),
        };
      case "user":
        return {
          heading: this.t.get("messages.counting.user.title"),
          body: this.t.get("messages.counting.user.description", {
            user: userMention(this.content.userId),
            ...this.content.stats,
          }),
        };
      case "leaderboard":
        return {
          heading: this.t.get(
            `messages.counting.leaderboards.${this.content.leaderboard}`,
          ),
          body: buildLeaderboard(this.t, this.content.entries),
        };
    }
  }
}
