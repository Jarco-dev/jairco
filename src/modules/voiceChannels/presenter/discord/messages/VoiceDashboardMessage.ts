import {
  type ButtonBuilder,
  ContainerBuilder,
  escapeMarkdown,
  MessageFlags,
  SeparatorBuilder,
  userMention,
} from "discord.js";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import { ClaimVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ClaimVoiceButton.ts";
import { LimitVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/LimitVoiceButton.ts";
import { OpenVoicePeopleButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/OpenVoicePeopleButton.ts";
import { OpenVoiceTransferButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/OpenVoiceTransferButton.ts";
import { RenameVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/RenameVoiceButton.ts";
import { ToggleVoiceHideButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ToggleVoiceHideButton.ts";
import { ToggleVoiceLockButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ToggleVoiceLockButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";
export interface VoiceDashboardDetails {
  name: string;
  userLimit: number;
  bannedIds: string[];
  claimDelayMinutes: number;
}

/** Shows every setting next to the button that changes it. */
export class VoiceDashboardMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly channel: PersonalVoiceChannel,
    private readonly details: VoiceDashboardDetails,
  ) {}

  build(): MessageResponse {
    const { t, channel, details } = this;
    const { discordId: id, locked, hidden, ownerLeftAt } = channel;
    const lock = locked ? "locked" : "unlocked";
    const visibility = hidden ? "hidden" : "visible";
    const limit = t.get("messages.voice.limitValue", {
      limit: details.userLimit || t.get("messages.voice.unlimited"),
    });

    const container = new ContainerBuilder().setAccentColor(COLORS.default);
    this.addRow(
      container,
      `## ${escapeMarkdown(details.name)}`,
      RenameVoiceButton.build(t, id),
    );
    container.addSeparatorComponents(new SeparatorBuilder());
    this.addRow(
      container,
      this.getSetting(
        t.get(`messages.voice.${lock}`),
        t.get(`messages.voice.${lock}Hint`),
      ),
      ToggleVoiceLockButton.build(t, id, locked),
    );
    this.addRow(
      container,
      this.getSetting(
        t.get(`messages.voice.${visibility}`),
        t.get(`messages.voice.${visibility}Hint`),
      ),
      ToggleVoiceHideButton.build(t, id, hidden),
    );
    this.addRow(
      container,
      this.getSetting(limit, t.get("messages.voice.limitHint")),
      LimitVoiceButton.build(t, id),
    );
    this.addRow(
      container,
      this.getPeople(),
      OpenVoicePeopleButton.build(t, id),
    );
    container
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents((c) => c.setContent(this.getOwner()))
      .addActionRowComponents((row) =>
        row.addComponents(
          OpenVoiceTransferButton.build(t, id),
          ClaimVoiceButton.build(t, id, ownerLeftAt !== null),
        ),
      );
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }

  private addRow(
    container: ContainerBuilder,
    text: string,
    button: ButtonBuilder,
  ): void {
    container.addSectionComponents((section) =>
      section
        .addTextDisplayComponents((c) => c.setContent(text))
        .setButtonAccessory(button),
    );
  }

  private getSetting(state: string, hint: string): string {
    return `**${state}**\n-# ${hint}`;
  }

  private getPeople(): string {
    const { t, channel, details } = this;
    const lists = [
      ["adminList", channel.getUserIds("admin")],
      ["whitelistList", channel.getUserIds("whitelisted")],
      ["banList", details.bannedIds],
    ] as const;
    const lines = lists
      .filter(([, userIds]) => userIds.length > 0)
      .map(([key, userIds]) => {
        const users = userIds.map((id) => userMention(id)).join(" ");
        return `-# ${t.get(`messages.voice.${key}`, { users })}`;
      });
    return [
      `**${t.get("messages.voice.peopleValue")}**`,
      ...(lines.length > 0
        ? lines
        : [`-# ${t.get("messages.voice.noPeople")}`]),
    ].join("\n");
  }

  private getOwner(): string {
    const { t, channel, details } = this;
    const owner = t.get("messages.voice.ownerValue", {
      owner: userMention(channel.owner.discordId),
    });
    const claimableAt = channel.getClaimableAt(details.claimDelayMinutes);
    if (!claimableAt) return owner;
    const time = formatDate(claimableAt, "t");
    return `${owner}\n-# ${t.get("messages.voice.ownerLeft", { time })}`;
  }
}
