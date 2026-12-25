import { userMention } from "discord.js";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import { RemoveFromCountingBlacklistButton } from "@/modules/settings/presenter/discord/components/counting/RemoveFromCountingBlacklistButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";

export class CountingBlacklistEntryMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly entry: CountingBlacklistEntry,
  ) {}

  build(): MessageResponse {
    const { t, stateId, entry } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `🚫 ${t.get("messages.countingBlacklistSettings.title")}`,
      description: t.get("messages.countingBlacklistSettings.entry", {
        user: userMention(entry.userDiscordId),
        givenBy: userMention(entry.givenByDiscordId),
        createdAt: formatDate(entry.createdAt, "f"),
        reason:
          entry.reason ?? t.get("messages.countingBlacklistSettings.noReason"),
      }),
      rows: [[RemoveFromCountingBlacklistButton.build(t, stateId)]],
    }).build();
  }
}
