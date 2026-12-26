import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WordChecker } from "@/modules/wordSnake/application/interfaces/WordChecker.ts";
import { WordCheckDuration } from "@/modules/wordSnake/application/metrics/WordSnakeMetrics.ts";
import { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const SPELLCHECK_URL = "https://woordenlijst.org/MolexServe/lexicon/spellcheck";
const TIMEOUT_MS = 5_000;

@injectable()
export class WoordenlijstWordChecker implements WordChecker {
  constructor(
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
  ) {}

  async isValid(word: SnakeWord): Promise<ResultType<boolean, AppError>> {
    const stopTimer = this.metrics.startTimer(WordCheckDuration);
    try {
      const query = new URLSearchParams({
        database: "gig_pro_wrdlst",
        word: word.spelling,
      });
      const response = await fetch(`${SPELLCHECK_URL}?${query}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`Unexpected status ${response.status}`);

      const body = await response.text();
      const corrections =
        /<corrections>([^<]*)<\/corrections>/.exec(body)?.[1] ?? "";
      const isValid = corrections
        .split("|")
        .some(
          (correction) => SnakeWord.normalize(correction.trim()) === word.value,
        );
      stopTimer({ outcome: isValid ? "valid" : "invalid" });
      return okRes(isValid);
    } catch (error) {
      stopTimer({ outcome: "error" });
      this.logger.error("Failed to check word", { error, word: word.spelling });
      return errRes(AppError.internal("Failed to check word"));
    }
  }
}
