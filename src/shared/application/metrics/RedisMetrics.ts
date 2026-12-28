import {
  defineGauge,
  defineHistogram,
} from "@/shared/application/interfaces/Metrics.ts";

export type RedisOperation = "get" | "set" | "replace" | "delete";

export const RedisOperationDuration = defineHistogram<{
  operation: RedisOperation;
  outcome: "succeeded" | "failed";
}>({
  name: "jairco_redis_operation_duration_seconds",
  help: "Duration of operations on Redis",
  labels: {
    operation: ["get", "set", "replace", "delete"],
    outcome: ["succeeded", "failed"],
  },
  buckets: [0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1, 0.5, 1],
});

export const RedisUp = defineGauge({
  name: "jairco_redis_up",
  help: "1 when the connection with Redis is ready, 0 otherwise",
  labels: {},
});
