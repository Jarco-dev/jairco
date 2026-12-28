import type { SqlMiddleware } from "@prisma/orm-postgres/family-runtime";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import { DatabaseQueryDuration } from "@/shared/application/metrics/DatabaseMetrics.ts";

const OPERATION = Symbol("metrics.operation");

/** Records the duration of every statement. */
export function createMetricsMiddleware(metrics: Metrics): SqlMiddleware {
  return {
    name: "metrics",
    familyId: "sql",
    async beforeEncode(plan, ctx) {
      ctx.state(OPERATION).kind = plan.ast.kind;
    },
    async activityEnded(_activity, result, ctx) {
      if (result.kind !== "statement") return;
      metrics.observe(
        DatabaseQueryDuration,
        {
          operation: String(ctx.state(OPERATION).kind ?? "unknown"),
          outcome: result.outcome,
        },
        result.latencyMs / 1000,
      );
    },
  };
}
