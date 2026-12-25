import {
  ApplicationCommandType,
  ContextMenuCommandBuilder,
  type MessageContextMenuCommandInteraction,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CringeAdder } from "@/modules/cringe/presenter/discord/services/CringeAdder.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { MessageContextMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ContextMenuHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";

@injectable()
export class AddCringeContextMenu extends MessageContextMenuHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(CringeAdder) private adder: CringeAdder,
  ) {
    super();
  }

  getBuilder(): ContextMenuCommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "contextMenus.addCringe",
    );
    return new ContextMenuCommandBuilder()
      .setType(ApplicationCommandType.Message)
      .setName(t("name"))
      .setNameLocalizations(tAll("name"));
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.AddCringe;
  }

  async handle(
    i: MessageContextMenuCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    return this.adder.add(i, i.targetMessage.author.id, i.targetMessage);
  }
}
