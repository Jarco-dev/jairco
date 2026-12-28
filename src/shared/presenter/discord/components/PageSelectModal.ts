import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type {
  Panel,
  PanelData,
} from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

/** Asks for a page number, opened by a PageSelectButton. */
export abstract class PageSelectModal<
  TData extends PanelData,
> extends ModalHandler {
  protected abstract readonly panel: Panel<TData>;
  protected abstract readonly translator: Translator;

  /** The change to the panel that shows this page, counted from 0. */
  protected abstract getChanges(page: number): Partial<TData>;

  /** The input's ID holds the page count, to check the answer against. */
  static build(
    t: LocaleTranslator,
    name: string,
    stateId?: string,
    page = 0,
    pageCount = 1,
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setTitle(t.get("shared.pageSelect.title"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("shared.pageSelect.page"))
          .setDescription(
            t.get("shared.pageSelect.description", { max: pageCount }),
          )
          .setTextInputComponent((input) =>
            input
              .setCustomId(CustomId.encode("page", String(pageCount)).encoded)
              .setStyle(TextInputStyle.Short)
              .setPlaceholder(String(page + 1))
              .setMaxLength(String(pageCount).length)
              .setRequired(true),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return PageSelectModal.build(t, this.name, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const inputId = i.fields.fields.firstKey();
    if (!inputId) return errRes(AppError.validation("Modal has no page input"));
    const pageCount = Number(CustomId.decode(inputId).stateId);
    const input = i.fields.getTextInputValue(inputId).trim();
    const page = Number(input);

    if (!/^\d+$/.test(input) || page < 1 || page > pageCount) {
      await replyStatus(
        i,
        this.translator.forLocale(resolveLocale(i)),
        StatusMessageType.Error,
        "shared.pageSelect.invalid",
        { max: pageCount },
      );
      return okRes(undefined);
    }
    return this.panel.update(i, stateId, this.getChanges(page - 1));
  }
}
