import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type {
  Panel,
  PanelData,
} from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";

/** Shows the current page, and opens a modal to go to another one. */
export abstract class PageSelectButton<
  TData extends PanelData,
> extends ButtonHandler {
  protected abstract readonly modalName: string;
  protected abstract readonly panel: Panel<TData>;
  protected abstract readonly translator: Translator;

  static build(
    name: string,
    stateId?: string,
    page = 0,
    pageCount = 1,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setLabel(`${page + 1}/${pageCount}`)
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(_t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return PageSelectButton.build(this.name, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    // Only the rendered message knows how many pages there are
    const { component } = i;
    const label =
      "label" in component
        ? component.label?.match(/^(\d+)\/(\d+)$/)
        : undefined;
    if (!label)
      return errRes(AppError.validation("Button doesn't show a page number"));
    await i.showModal(
      PageSelectModal.build(
        this.translator.forLocale(resolveLocale(i)),
        this.modalName,
        stateId,
        Number(label[1]) - 1,
        Number(label[2]),
      ),
    );
    return okRes(undefined);
  }
}
