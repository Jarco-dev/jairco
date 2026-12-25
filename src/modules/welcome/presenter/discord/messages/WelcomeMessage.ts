import { userMention } from "discord.js";
import { WELCOME_MESSAGE_RULES } from "@/modules/welcome/domain/rules/WelcomeMessageRules.ts";

export class WelcomeMessage {
  constructor(
    private readonly template: string,
    private readonly userId: string,
  ) {}

  /** Only the new member can be pinged, whatever the message contains. */
  build(): { content: string; allowedMentions: { users: string[] } } {
    return {
      content: this.template.replaceAll(
        WELCOME_MESSAGE_RULES.USER_PLACEHOLDER,
        userMention(this.userId),
      ),
      allowedMentions: { users: [this.userId] },
    };
  }
}
