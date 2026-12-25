import type { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface WordChecker {
  /** Returns an error when the word couldn't be checked. */
  isValid(word: SnakeWord): Promise<ResultType<boolean, AppError>>;
}
