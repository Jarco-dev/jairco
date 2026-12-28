import {
  defineCounter,
  defineGauge,
} from "@/shared/application/interfaces/Metrics.ts";

export const RestRequests = defineCounter<{
  method: string;
  route: string;
  status: string;
}>({
  name: "jairco_discord_rest_requests_total",
  help: "Responses from the Discord API, by route without IDs",
  labels: { method: "any", route: "any", status: "any" },
});

export const RateLimits = defineCounter<{ method: string; route: string }>({
  name: "jairco_discord_rate_limits_total",
  help: "Requests that had to wait for a rate limit of the Discord API",
  labels: { method: "any", route: "any" },
});

export const GatewayEvents = defineCounter<{
  event: "disconnect" | "reconnecting" | "resume";
}>({
  name: "jairco_discord_gateway_events_total",
  help: "Changes of the connection with the Discord gateway",
  labels: { event: ["disconnect", "reconnecting", "resume"] },
});

export const DiscordGuilds = defineGauge({
  name: "jairco_discord_guilds",
  help: "Servers the bot is in",
  labels: {},
});

export const DiscordMembers = defineGauge({
  name: "jairco_discord_members",
  help: "Members of all servers together, someone in two servers counts twice",
  labels: {},
});

export const GatewayReady = defineGauge({
  name: "jairco_discord_gateway_ready",
  help: "1 when the bot is connected to the Discord gateway, 0 otherwise",
  labels: {},
});

export const GatewayPing = defineGauge({
  name: "jairco_discord_gateway_ping_seconds",
  help: "Average ping of the Discord gateway",
  labels: {},
});
