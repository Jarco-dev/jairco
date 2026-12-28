import type {
  AnySelectMenuInteraction,
  ButtonBuilder,
  ButtonInteraction,
  ModalBuilder,
  ModalSubmitInteraction,
} from "discord.js";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { Handler } from "@/shared/presenter/discord/interfaces/handlers/Handler.ts";

export type AnyComponentHandler = ComponentHandler<
  ComponentInteraction,
  unknown
>;

export type ComponentKind = "button" | "selectMenu" | "modal";

export type ComponentInteraction =
  ButtonInteraction | AnySelectMenuInteraction | ModalSubmitInteraction;

export abstract class ComponentHandler<
  TInteraction extends ComponentInteraction,
  TBuilder,
> extends Handler {
  abstract readonly kind: ComponentKind;
  abstract readonly name: string;

  abstract getBuilder(T: LocaleTranslator, stateId?: string): TBuilder;

  getUseState(): boolean {
    return false;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  abstract handle(
    i: TInteraction,
    stateId?: string,
  ): MaybePromise<ResultType<void, AppError>>;
}

export abstract class ButtonHandler extends ComponentHandler<
  ButtonInteraction,
  ButtonBuilder
> {
  readonly kind = "button" as const;
}

export abstract class SelectMenuHandler<TBuilder> extends ComponentHandler<
  AnySelectMenuInteraction,
  TBuilder
> {
  readonly kind = "selectMenu" as const;
}

export abstract class ModalHandler extends ComponentHandler<
  ModalSubmitInteraction,
  ModalBuilder
> {
  readonly kind = "modal" as const;
}
