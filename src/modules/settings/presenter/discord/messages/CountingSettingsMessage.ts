import type { MessageActionRowComponentBuilder } from "discord.js";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { CountingSettings } from "@/modules/counting/domain/entities/CountingSettings.ts";
import { AddToCountingBlacklistButton } from "@/modules/settings/presenter/discord/components/counting/AddToCountingBlacklistButton.ts";
import { CountingBlacklistNextPageButton } from "@/modules/settings/presenter/discord/components/counting/CountingBlacklistNextPageButton.ts";
import { CountingBlacklistPageSelectButton } from "@/modules/settings/presenter/discord/components/counting/CountingBlacklistPageSelectButton.ts";
import { CountingBlacklistPreviousPageButton } from "@/modules/settings/presenter/discord/components/counting/CountingBlacklistPreviousPageButton.ts";
import { CountingBlacklistSelect } from "@/modules/settings/presenter/discord/components/counting/CountingBlacklistSelect.ts";
import { CountingChannelSelect } from "@/modules/settings/presenter/discord/components/counting/CountingChannelSelect.ts";
import { ToggleCountingButton } from "@/modules/settings/presenter/discord/components/counting/ToggleCountingButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

type NamedEntry = { entry: CountingBlacklistEntry; name: string };

export class CountingSettingsMessage implements BaseMessage {
  /** Leave out the settings or the blacklist when the user can't manage them. */
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: CountingSettings | null,
    private readonly blacklist: Page<NamedEntry> | null,
  ) {}

  build(): MessageResponse {
    const { t, stateId, settings, blacklist } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `🔢 ${t.get("messages.countingSettings.title")}`,
      description: t.get("messages.countingSettings.description"),
      ...(settings && {
        status: {
          enabled: settings.enabled,
          canEnable: settings.isComplete,
          button: ToggleCountingButton.build(
            t,
            stateId,
            settings.enabled,
            settings.enabled || settings.isComplete,
          ),
        },
        texts: [`**${t.get("messages.settings.channel")}**`],
        rows: [[CountingChannelSelect.build(t, stateId, settings.channelId)]],
      }),
      ...(blacklist && { section: this.getBlacklistSection(blacklist) }),
    }).build();
  }

  private getBlacklistSection(blacklist: Page<NamedEntry>) {
    const { t, stateId } = this;
    const rows: MessageActionRowComponentBuilder[][] = [];
    if (blacklist.items.length > 0)
      rows.push([CountingBlacklistSelect.build(t, stateId, blacklist.items)]);
    if (blacklist.pageCount > 1) {
      rows.push(
        PageButton.buildRow(
          {
            previous: CountingBlacklistPreviousPageButton.NAME,
            select: CountingBlacklistPageSelectButton.NAME,
            next: CountingBlacklistNextPageButton.NAME,
          },
          stateId,
          blacklist.page,
          blacklist.pageCount,
        ).components,
      );
    }
    rows.push([AddToCountingBlacklistButton.build(t, stateId)]);

    const title = t.get("messages.countingBlacklistSettings.title");
    const description = t.get(
      "messages.countingBlacklistSettings.description",
      { count: blacklist.total },
    );
    return { text: `**🚫 ${title}**\n${description}`, rows };
  }
}
