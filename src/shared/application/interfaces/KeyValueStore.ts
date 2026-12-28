import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface KeyValueStore {
  get(key: string): Promise<ResultType<string | null, AppError>>;
  set(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<ResultType<void, AppError>>;

  replace(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<ResultType<boolean, AppError>>;

  delete(key: string): Promise<ResultType<boolean, AppError>>;
}
