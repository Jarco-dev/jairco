import { inject, injectable } from "inversify";
import type {
  HttpEndpoint,
  HttpResponse,
} from "@/shared/application/interfaces/HttpEndpoint.ts";
import type { MetricsExporter } from "@/shared/application/interfaces/MetricsExporter.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

@injectable()
export class MetricsEndpoint implements HttpEndpoint {
  readonly method = "GET" as const;
  readonly path = "/metrics";
  constructor(
    @inject(SharedDiTypes.MetricsExporter) private exporter: MetricsExporter,
  ) {}

  async handle(): Promise<ResultType<HttpResponse, AppError>> {
    const { contentType, content } = await this.exporter.export();
    return okRes({ status: 200, contentType, body: content });
  }
}
