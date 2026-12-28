import { defineHistogram } from "@/shared/application/interfaces/Metrics.ts";

export const DatabaseQueryDuration = defineHistogram<{
  operation: string;
  outcome: string;
}>({
  name: "jairco_database_query_duration_seconds",
  help: "Duration of statements sent to Postgres",
  labels: { operation: "any", outcome: "any" },
  buckets: [0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 5],
});
