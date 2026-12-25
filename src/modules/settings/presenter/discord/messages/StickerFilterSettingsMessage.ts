import type { MessageActionRowComponentBuilder } from "discord.js";
import type { StickerFilterSettings } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";
import { StickerFilterChannelSelect } from "@/modules/settings/presenter/discord/components/stickerFilter/StickerFilterChannelSelect.ts";
import { StickerFilterNextPageButton } from "@/modules/settings/presenter/discord/components/stickerFilter/StickerFilterNextPageButton.ts";
import { StickerFilterPageSelectButton } from "@/modules/settings/presenter/discord/components/stickerFilter/StickerFilterPageSelectButton.ts";
import { StickerFilterPreviousPageButton } from "@/modules/settings/presenter/discord/components/stickerFilter/StickerFilterPreviousPageButton.ts";
import { ToggleStickerFilterButton } from "@/modules/settings/presenter/discord/components/stickerFilter/ToggleStickerFilterButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class StickerFilterSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: StickerFilterSettings,
    private readonly channels: Page<string>,
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings, channels } = this;
    const rows: MessageActionRowComponentBuilder[][] = [
      [StickerFilterChannelSelect.build(t, stateId, channels.items)],
    ];
    if (channels.pageCount > 1) {
      rows.push(
        PageButton.buildRow(
          {
            previous: StickerFilterPreviousPageButton.NAME,
            select: StickerFilterPageSelectButton.NAME,
            next: StickerFilterNextPageButton.NAME,
          },
          stateId,
          channels.page,
          channels.pageCount,
        ).components,
      );
    }
    return new SettingsPageMessage(t, stateId, {
      title: `🧹 ${t.get("messages.stickerFilterSettings.title")}`,
      description: t.get("messages.stickerFilterSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: true,
        button: ToggleStickerFilterButton.build(t, stateId, settings.enabled),
      },
      rows,
    }).build();
  }
}
