import type { SlashCommandOptionsOnlyBuilder } from "discord.js";
import {
  type ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { CommandHandler } from "@/shared/presenter/discord/interfaces/handlers/CommandHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

const BANS_PER_PAGE = 1000;

@injectable()
export class BanCountCommand extends CommandHandler<SlashCommandOptionsOnlyBuilder> {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  getBuilder(): SlashCommandOptionsOnlyBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "commands.banCount.builder",
    );

    return new SlashCommandBuilder()
      .setName(t("name"))
      .setNameLocalizations(tAll("name"))
      .setDescription(t("description"))
      .setDescriptionLocalizations(tAll("description"));
  }

  getGuildOnly(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ViewBanCount;
  }

  async handle(
    i: ChatInputCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const t = this.translator.forLocale(resolveLocale(i));
    const me = await i.guild.members.fetchMe();
    if (!me.permissions.has(PermissionFlagsBits.BanMembers)) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "commands.banCount.missingPermission",
      );
      return okRes(undefined);
    }

    await i.deferReply();
    let count = 0;
    let after: string | undefined;
    while (true) {
      const bans = await i.guild.bans.fetch({
        limit: BANS_PER_PAGE,
        after,
        cache: false,
      });
      count += bans.size;
      if (bans.size < BANS_PER_PAGE) break;
      after = bans.lastKey();
    }

    await i.editReply(
      new StatusMessage(
        t,
        StatusMessageType.Success,
        "commands.banCount.result",
        { count },
      ).build(),
    );
    return okRes(undefined);
  }
}
