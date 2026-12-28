import {
  ContainerBuilder,
  type MessageActionRowComponentBuilder,
  MessageFlags,
} from "discord.js";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import { KickVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/people/KickVoiceSelect.ts";
import { VoiceAdminsSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceAdminsSelect.ts";
import { VoiceBansSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceBansSelect.ts";
import { VoiceWhitelistSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceWhitelistSelect.ts";
import type { VoiceUserOption } from "@/modules/voiceChannels/presenter/discord/lib/buildVoiceUserSelect.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";
export class VoicePeopleMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly channel: PersonalVoiceChannel,
    private readonly bannedIds: string[],
    /** The people that can be kicked. */
    private readonly present: VoiceUserOption[],
  ) {}

  build(): MessageResponse {
    const { t, channel } = this;
    const id = channel.discordId;
    const sections: [string, MessageActionRowComponentBuilder][] = [
      [
        t.get("messages.voice.admins"),
        VoiceAdminsSelect.build(t, id, channel.getUserIds("admin")),
      ],
      [
        t.get("messages.voice.whitelist"),
        VoiceWhitelistSelect.build(t, id, channel.getUserIds("whitelisted")),
      ],
      [
        t.get("messages.voice.bans"),
        VoiceBansSelect.build(t, id, this.bannedIds),
      ],
    ];
    if (this.present.length > 0) {
      sections.push([
        t.get("messages.voice.kick"),
        KickVoiceSelect.build(t, id, this.present),
      ]);
    }

    const container = new ContainerBuilder()
      .setAccentColor(COLORS.default)
      .addTextDisplayComponents((c) =>
        c.setContent(`## ${t.get("messages.voice.peopleTitle")}`),
      );
    for (const [text, select] of sections) {
      container
        .addTextDisplayComponents((c) => c.setContent(text))
        .addActionRowComponents((row) => row.addComponents(select));
    }
    return { components: [container], flags: [MessageFlags.IsComponentsV2] };
  }
}
