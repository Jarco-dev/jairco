import { type Client, RESTEvents } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import {
  RateLimits,
  RestRequests,
} from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

/** Counts requests to the Discord API. These aren't client events, so EventDispatcher can't do it. */
@injectable()
export class RestMetrics {
  constructor(
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @inject(DiTypes.discord.Client) private client: Client,
  ) {}

  attach(): void {
    this.client.rest.on(RESTEvents.Response, ({ method, route }, { status }) =>
      this.metrics.increment(RestRequests, {
        method: method.toUpperCase(),
        route,
        status: status.toString(),
      }),
    );
    this.client.rest.on(RESTEvents.RateLimited, ({ method, route }) =>
      this.metrics.increment(RateLimits, {
        method: method.toUpperCase(),
        route,
      }),
    );
  }
}
