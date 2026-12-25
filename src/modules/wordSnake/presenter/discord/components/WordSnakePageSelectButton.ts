import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { WordSnakePageSelectModal } from "@/modules/wordSnake/presenter/discord/components/WordSnakePageSelectModal.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class WordSnakePageSelectButton extends PageSelectButton<WordSnakePanelData> {
  static readonly NAME = "wordSnakePageSelect";
  readonly name = WordSnakePageSelectButton.NAME;
  protected readonly modalName = WordSnakePageSelectModal.NAME;

  constructor(
    @inject(DiTypes.wordSnake.WordSnakePanel)
    protected readonly panel: Panel<WordSnakePanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }
}
