import { ContainerBuilder, MessageFlags } from "discord.js";
import type {
  LocaleTranslator,
  TranslationKey,
  TranslationParams,
} from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { COLORS } from "@/shared/presenter/discord/messages/shared/MessageColors.ts";

export enum StatusMessageType {
  Success = "success",
  Error = "error",
  Warning = "warning",
  Record = "record",
}

interface StatusOptions {
  emoji: string;
  color: (typeof COLORS)[keyof typeof COLORS];
}

interface StatusLayout {
  title: TranslationKey;
  /** Small text at the bottom. */
  hint?: TranslationKey;
  /** Replaces the emoji of the status type. */
  emoji?: string;
}

/** One line, or a title with details and a hint when a layout is given. */
export class StatusMessage implements BaseMessage {
  private readonly statusOptions: Record<StatusMessageType, StatusOptions> = {
    success: { emoji: "✅", color: COLORS.success },
    error: { emoji: "❌", color: COLORS.error },
    warning: { emoji: "⚠️", color: COLORS.warning },
    record: { emoji: "🏆", color: COLORS.record },
  };
  private options: StatusOptions;

  constructor(
    private readonly t: LocaleTranslator,
    type: StatusMessageType,
    private readonly key: TranslationKey,
    private readonly params?: TranslationParams,
    private readonly layout?: StatusLayout,
  ) {
    this.options = this.statusOptions[type];
  }

  build(): MessageResponse {
    const container = new ContainerBuilder()
      .setAccentColor(this.options.color)
      .addTextDisplayComponents((c) => c.setContent(this.getContent()));

    return {
      components: [container],
      flags: [MessageFlags.IsComponentsV2],
    };
  }

  private getContent(): string {
    const { t, params, layout } = this;
    const content = t.get(this.key, params);
    const emoji = layout?.emoji ?? this.options.emoji;
    if (!layout) return `${emoji}  ${content}`;

    const lines = [`### ${emoji} ${t.get(layout.title, params)}`, content];
    if (layout.hint) lines.push(`-# ${t.get(layout.hint, params)}`);
    return lines.join("\n");
  }
}
