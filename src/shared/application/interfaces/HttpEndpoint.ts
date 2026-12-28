import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface HttpRequest {
  query: URLSearchParams;
}

export interface HttpResponse {
  status: number;
  contentType: string;
  body: string;
}

export interface HttpEndpoint {
  readonly method: HttpMethod;
  /** Has to match exactly, starts with a slash. */
  readonly path: string;
  handle(
    request: HttpRequest,
  ): MaybePromise<ResultType<HttpResponse, AppError>>;
}
