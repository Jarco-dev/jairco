import type { ResolutionContext } from "inversify";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

type Output<TUseCase> =
  TUseCase extends UseCase<never, infer TOutput> ? TOutput : never;

/** For `onActivation` of a use case: records what it returns, unless that's an error. */
export const recordResult =
  <TUseCase extends UseCase<never, unknown>>(
    record: (value: Output<TUseCase>, metrics: Metrics) => void,
  ) =>
  (context: ResolutionContext, useCase: TUseCase): TUseCase => {
    const metrics = context.get<Metrics>(SharedDiTypes.Metrics);
    const execute = useCase.execute.bind(useCase);
    useCase.execute = async (
      input: never,
    ): Promise<ResultType<unknown, AppError>> => {
      const result = await execute(input);
      if (result.isOk()) record(result.value as Output<TUseCase>, metrics);
      return result;
    };
    return useCase;
  };
