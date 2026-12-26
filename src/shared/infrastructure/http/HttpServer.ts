import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { inject, injectable, multiInject, optional } from "inversify";
import type {
  HttpEndpoint,
  HttpResponse,
} from "@/shared/application/interfaces/HttpEndpoint.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { env } from "@/shared/infrastructure/config/env.ts";
import { AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

const ERROR_STATUSES: Record<AppErrorCodes, number> = {
  [AppErrorCodes.ValidationFailed]: 400,
  [AppErrorCodes.Unauthorized]: 401,
  [AppErrorCodes.NotFound]: 404,
  [AppErrorCodes.Conflict]: 409,
  [AppErrorCodes.Expired]: 410,
  [AppErrorCodes.InternalError]: 500,
};

@injectable()
export class HttpServer {
  private readonly byPath = new Map<string, Map<string, HttpEndpoint>>();
  private readonly server = createServer((request, response) =>
    this.handle(request, response),
  );

  constructor(
    @inject(SharedDiTypes.envConfig) private config: typeof env,
    @inject(SharedDiTypes.Logger) private logger: Logger,
    @multiInject(SharedDiTypes.HttpEndpoint)
    @optional()
    endpoints: HttpEndpoint[] = [],
  ) {
    for (const endpoint of endpoints) {
      const byMethod =
        this.byPath.get(endpoint.path) ?? new Map<string, HttpEndpoint>();
      if (byMethod.has(endpoint.method)) {
        throw new Error(
          `[HttpServer] Duplicate endpoint "${endpoint.method} ${endpoint.path}"`,
        );
      }

      byMethod.set(endpoint.method, endpoint);
      this.byPath.set(endpoint.path, byMethod);
      this.logger.verbose(
        `[HttpServer] Registered endpoint: ${endpoint.method} ${endpoint.path}`,
      );
    }

    // Also covers a port that is already in use, the bot works without the server
    this.server.on("error", (error) =>
      this.logger.error("[HttpServer] Server error", { error }),
    );
  }

  start(): void {
    const port = this.config.HTTP_PORT;
    this.server.listen(port, () =>
      this.logger.info(`[HttpServer] Listening on port ${port}`),
    );
  }

  stop(): void {
    this.server.close();
  }

  private async handle(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    const { status, contentType, body } = await this.dispatch(
      request,
      response,
    ).catch((error) => {
      this.logger.error("[HttpServer] Endpoint threw an error", {
        error,
        method: request.method,
      });
      return this.buildError(500, AppErrorCodes.InternalError);
    });
    response.writeHead(status, { "Content-Type": contentType }).end(body);
  }

  private async dispatch(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<HttpResponse> {
    const [path = "/", query] = (request.url ?? "/").split("?", 2);
    const byMethod = this.byPath.get(path);
    if (!byMethod) return this.buildError(404, AppErrorCodes.NotFound);

    const endpoint = byMethod.get(request.method ?? "");
    if (!endpoint) {
      response.setHeader("Allow", [...byMethod.keys()].join(", "));
      return this.buildError(405, "MethodNotAllowed");
    }

    const result = await endpoint.handle({ query: new URLSearchParams(query) });
    if (result.isOk()) return result.value;

    const code = result.error.code as AppErrorCodes;
    return this.buildError(ERROR_STATUSES[code], code);
  }

  private buildError(status: number, code: string): HttpResponse {
    return {
      status,
      contentType: "application/json; charset=utf-8",
      body: JSON.stringify({ error: code }),
    };
  }
}
