import type { MessageActionRowComponentBuilder } from "discord.js";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  escapeMarkdown,
  messageLink,
  userMention,
} from "discord.js";
import type {
  CringeLeaderboardEntry,
  CringeStatistics,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { CringeDirection } from "@/modules/cringe/domain/values/CringeDirection.ts";
import { CringeDirectionButton } from "@/modules/cringe/presenter/discord/components/CringeDirectionButton.ts";
import { CringeEntrySelect } from "@/modules/cringe/presenter/discord/components/CringeEntrySelect.ts";
import { CringeNextPageButton } from "@/modules/cringe/presenter/discord/components/CringeNextPageButton.ts";
import { CringePageSelectButton } from "@/modules/cringe/presenter/discord/components/CringePageSelectButton.ts";
import { CringePreviousPageButton } from "@/modules/cringe/presenter/discord/components/CringePreviousPageButton.ts";
import { CringeUserSelect } from "@/modules/cringe/presenter/discord/components/CringeUserSelect.ts";
import { CringeViewSelect } from "@/modules/cringe/presenter/discord/components/CringeViewSelect.ts";
import { CringeCancelButton } from "@/modules/cringe/presenter/discord/components/delete/CringeCancelButton.ts";
import { CringeConfirmButton } from "@/modules/cringe/presenter/discord/components/delete/CringeConfirmButton.ts";
import { CringeDeleteButton } from "@/modules/cringe/presenter/discord/components/delete/CringeDeleteButton.ts";
import { CringeResetButton } from "@/modules/cringe/presenter/discord/components/delete/CringeResetButton.ts";
import { CringeAllTimePeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeAllTimePeriodButton.ts";
import { CringeMonthPeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeMonthPeriodButton.ts";
import { CringePeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringePeriodButton.ts";
import { CringeYearPeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeYearPeriodButton.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { buildLeaderboard } from "@/shared/presenter/discord/lib/buildLeaderboard.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";

const LINE_CONTENT_LENGTH = 60;
const ENTRY_CONTENT_LENGTH = 1500;

export type CringePanelContent =
  | { type: "statistics"; statistics: CringeStatistics }
  | {
      type: "leaderboard";
      direction: CringeDirection;
      entries: Page<CringeLeaderboardEntry>;
    }
  | { type: "user"; userId: string; cringes: Page<Cringe> }
  | { type: "cringe"; cringe: Cringe };

export class CringePanelMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly state: State<CringePanelData>,
    private readonly content: CringePanelContent,
    private readonly guildId: string,
    private readonly canManage: boolean,
  ) {}

  build(): MessageResponse {
    const { id, data } = this.state;
    const rows: ActionRowBuilder<MessageActionRowComponentBuilder>[] = [
      ...this.getContentRows(),
      this.row(CringeViewSelect.build(this.t, id, data.view)),
      this.row(CringeUserSelect.build(this.t, id, data.userId)),
    ];
    return new PanelMessage({
      title: `😬 ${this.t.get("messages.cringe.title")}`,
      ...this.getText(),
      rows,
    }).build();
  }

  private getText(): { heading?: string; body: string } {
    const { content, t } = this;
    switch (content.type) {
      case "statistics":
        return {
          heading: t.get("messages.cringe.statistics.title"),
          body: t.get("messages.cringe.statistics.description", {
            ...content.statistics,
          }),
        };
      case "leaderboard":
        return {
          heading: `${t.get(`messages.cringe.leaderboards.${content.direction}`)} · ${t.get(`messages.cringe.periods.${this.state.data.period}`)}`,
          body: buildLeaderboard(t, content.entries),
        };
      case "user": {
        const { direction, confirming } = this.state.data;
        const params = {
          user: userMention(content.userId),
          count: content.cringes.total,
        };
        if (confirming === "reset") {
          return {
            body: t.get(
              direction === "received"
                ? "messages.cringe.confirmResetReceived"
                : "messages.cringe.confirmResetGiven",
              params,
            ),
          };
        }
        const lines = content.cringes.items.map((cringe) =>
          this.getLine(cringe),
        );
        return {
          body: [
            `**${t.get(`messages.cringe.${direction}`, params)}**`,
            ...lines,
          ].join("\n"),
        };
      }
      case "cringe": {
        const { cringe } = content;
        const details = t.get("messages.cringe.entry", {
          createdAt: formatDate(cringe.createdAt, "f"),
          givenBy: userMention(cringe.givenByDiscordId),
          receivedBy: userMention(cringe.receivedByDiscordId),
          message: cringe.message
            ? cringe.message.content.slice(0, ENTRY_CONTENT_LENGTH) || "-"
            : t.get("messages.cringe.noMessage"),
        });
        return {
          heading: t.get("messages.cringe.entryTitle", { id: cringe.id }),
          body:
            this.state.data.confirming === "delete"
              ? `${details}\n\n**${t.get("messages.cringe.confirmDelete")}**`
              : details,
        };
      }
    }
  }

  private getContentRows(): ActionRowBuilder<MessageActionRowComponentBuilder>[] {
    const { content, t } = this;
    const { id, data } = this.state;
    const pageNames = {
      previous: CringePreviousPageButton.NAME,
      select: CringePageSelectButton.NAME,
      next: CringeNextPageButton.NAME,
    };

    if (data.confirming) {
      return [
        this.row(
          CringeConfirmButton.build(t, id, data.confirming),
          CringeCancelButton.build(t, id),
        ),
      ];
    }
    if (content.type === "leaderboard") {
      const { page, pageCount } = content.entries;
      const periods = CringePeriodButton.buildRow(
        t,
        {
          month: CringeMonthPeriodButton.NAME,
          year: CringeYearPeriodButton.NAME,
          allTime: CringeAllTimePeriodButton.NAME,
        },
        id,
        data.period,
      );
      return pageCount > 1
        ? [periods, PageButton.buildRow(pageNames, id, page, pageCount)]
        : [periods];
    }
    if (content.type === "cringe") {
      const { message } = content.cringe;
      const buttons: ButtonBuilder[] = [CringeCancelButton.build(t, id, true)];
      if (message) {
        buttons.push(
          new ButtonBuilder()
            .setLabel(t.get("messages.cringe.goToMessage"))
            .setStyle(ButtonStyle.Link)
            .setURL(
              messageLink(
                message.channelDiscordId,
                message.messageDiscordId,
                this.guildId,
              ),
            ),
        );
      }
      if (this.canManage) buttons.push(CringeDeleteButton.build(t, id));
      return [this.row(...buttons)];
    }
    if (content.type !== "user") return [];

    const { cringes } = content;
    const rows: ActionRowBuilder<MessageActionRowComponentBuilder>[] = [];
    if (cringes.items.length > 0)
      rows.push(this.row(CringeEntrySelect.build(t, id, cringes.items)));
    if (cringes.pageCount > 1)
      rows.push(
        PageButton.buildRow(pageNames, id, cringes.page, cringes.pageCount),
      );

    const buttons = [CringeDirectionButton.build(t, id, data.direction)];
    if (this.canManage && cringes.total > 0)
      buttons.push(CringeResetButton.build(t, id));
    rows.push(this.row(...buttons));
    return rows;
  }

  private getLine(cringe: Cringe): string {
    const content = cringe.message?.content
      .replace(/\s+/g, " ")
      .slice(0, LINE_CONTENT_LENGTH);
    return this.t.get("messages.cringe.line", {
      id: cringe.id,
      createdAt: formatDate(cringe.createdAt),
      givenBy: userMention(cringe.givenByDiscordId),
      receivedBy: userMention(cringe.receivedByDiscordId),
      message: content ? `- ${escapeMarkdown(content)}` : "",
    });
  }

  private row(
    ...components: MessageActionRowComponentBuilder[]
  ): ActionRowBuilder<MessageActionRowComponentBuilder> {
    return new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
      components,
    );
  }
}
