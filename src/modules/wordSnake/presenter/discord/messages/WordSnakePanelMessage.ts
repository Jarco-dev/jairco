import type { MessageActionRowComponentBuilder } from "discord.js";
import { ActionRowBuilder, userMention } from "discord.js";
import type {
  GetWordSnakeStatisticsOutput,
  WordSnakeLeaderboardEntry,
  WordSnakeUserStats,
} from "@/modules/wordSnake/application/dtos/WordSnakeStatsDto.ts";
import type { WordSnakeLeaderboardType } from "@/modules/wordSnake/domain/values/WordSnakeLeaderboardType.ts";
import { WordSnakeNextPageButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakeNextPageButton.ts";
import { WordSnakePageSelectButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakePageSelectButton.ts";
import { WordSnakePreviousPageButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakePreviousPageButton.ts";
import { WordSnakeUserSelect } from "@/modules/wordSnake/presenter/discord/components/WordSnakeUserSelect.ts";
import { WordSnakeViewSelect } from "@/modules/wordSnake/presenter/discord/components/WordSnakeViewSelect.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { buildLeaderboard } from "@/shared/presenter/discord/lib/buildLeaderboard.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

export type WordSnakePanelContent =
  | { type: "statistics"; statistics: GetWordSnakeStatisticsOutput }
  | { type: "user"; userId: string; stats: WordSnakeUserStats }
  | {
      type: "leaderboard";
      leaderboard: WordSnakeLeaderboardType;
      entries: Page<WordSnakeLeaderboardEntry>;
    };

export class WordSnakePanelMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<WordSnakePanelData>,
    private readonly content: WordSnakePanelContent,
  ) {}

  build(): MessageResponse {
    const { id, data } = this.state;
    const rows: ActionRowBuilder<MessageActionRowComponentBuilder>[] = [
      new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
        WordSnakeViewSelect.build(this.t, id, data.view),
      ),
      new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
        WordSnakeUserSelect.build(this.t, id, data.userId),
      ),
    ];
    if (
      this.content.type === "leaderboard" &&
      this.content.entries.pageCount > 1
    ) {
      rows.unshift(
        PageButton.buildRow(
          {
            previous: WordSnakePreviousPageButton.NAME,
            select: WordSnakePageSelectButton.NAME,
            next: WordSnakeNextPageButton.NAME,
          },
          id,
          this.content.entries.page,
          this.content.entries.pageCount,
        ),
      );
    }

    return new PanelMessage({
      title: `🐍 ${this.t.get("messages.wordSnake.title")}`,
      ...this.getText(),
      rows,
    }).build();
  }

  private getText(): { heading: string; body: string } {
    switch (this.content.type) {
      case "statistics":
        return {
          heading: this.t.get("messages.wordSnake.statistics.title"),
          body: this.t.get("messages.wordSnake.statistics.description", {
            ...this.content.statistics,
          }),
        };
      case "user":
        return {
          heading: this.t.get("messages.wordSnake.user.title"),
          body: this.t.get("messages.wordSnake.user.description", {
            user: userMention(this.content.userId),
            ...this.content.stats,
          }),
        };
      case "leaderboard":
        return {
          heading: this.t.get(
            `messages.wordSnake.leaderboards.${this.content.leaderboard}`,
          ),
          body: buildLeaderboard(this.t, this.content.entries),
        };
    }
  }
}
