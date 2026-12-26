import type { SlashCommandOptionsOnlyBuilder } from "discord.js";
import {
  type ChatInputCommandInteraction,
  OAuth2Scopes,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { InviteMessage } from "@/shared/presenter/discord/messages/InviteMessage.ts";

@injectable()
export class InviteCommand extends CommandHandler<SlashCommandOptionsOnlyBuilder> {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  getBuilder(): SlashCommandOptionsOnlyBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.invite.builder",
    );

    return new SlashCommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"));
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const t = this.translator.forLocale(resolveLocale(i));
    const url = i.client.generateInvite({
      scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands],
      permissions: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.AddReactions,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.MentionEveryone,
        PermissionFlagsBits.BanMembers,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ManageRoles,
        PermissionFlagsBits.MoveMembers,
        // Discord only copies permissions of a voice category that the bot has itself
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.UseVAD,
        PermissionFlagsBits.Stream,
        PermissionFlagsBits.UseEmbeddedActivities,
        PermissionFlagsBits.UseSoundboard,
        PermissionFlagsBits.UseExternalSounds,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.CreatePrivateThreads,
      ],
    });
    await i.reply(new InviteMessage(t, url).build());
    return okRes(undefined);
  }
}
