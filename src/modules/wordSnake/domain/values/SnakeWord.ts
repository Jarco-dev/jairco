import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export class SnakeWord {
  private constructor(
    /** Lowercase, with the accents the user typed. */
    readonly spelling: string,
    /** Lowercase without accents, used to compare words and letters. */
    readonly value: string,
  ) {}

  static create(content: string): ResultType<SnakeWord, AppError> {
    const spelling =
      content.trim().split(/\s+/)[0]?.toLowerCase().normalize("NFC") ?? "";
    const value = SnakeWord.normalize(spelling);
    if (!/^[a-z'-]*[a-z][a-z'-]*[a-z]$/.test(value))
      return errRes(AppError.validation("Invalid word"));
    return okRes(new SnakeWord(spelling, value));
  }

  static normalize(word: string): string {
    return word
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll("’", "'");
  }

  get firstLetter(): string {
    return this.value.replace(/[^a-z]/g, "").charAt(0);
  }
}
