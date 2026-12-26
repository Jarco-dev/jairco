import {
  defineCounter,
  defineHistogram,
} from "@/shared/application/interfaces/Metrics.ts";
import {
  OUTCOMES,
  type Outcome,
} from "@/shared/application/metrics/Outcome.ts";
import type { ComponentKind } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";

const BUCKETS = [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10];

export type InteractionType =
  "command" | "autocomplete" | "contextMenu" | ComponentKind;
export type InteractionLabels = { type: InteractionType; name: string };

const INTERACTION_LABELS = {
  type: [
    "command",
    "autocomplete",
    "contextMenu",
    "button",
    "selectMenu",
    "modal",
  ],
  name: "any",
} as const;

export const InteractionMetrics = {
  total: defineCounter<InteractionLabels & { outcome: Outcome }>({
    name: "jairco_interactions_total",
    help: "Handled commands, context menus and components",
    labels: { ...INTERACTION_LABELS, outcome: OUTCOMES },
  }),
  duration: defineHistogram<InteractionLabels>({
    name: "jairco_interaction_duration_seconds",
    help: "Time it took to handle an interaction",
    labels: INTERACTION_LABELS,
    buckets: BUCKETS,
  }),
};

export type EventLabels = { event: string; handler: string };

export const EventMetrics = {
  total: defineCounter<EventLabels & { outcome: Outcome }>({
    name: "jairco_events_total",
    help: "Discord events, counted once for every handler",
    labels: { event: "any", handler: "any", outcome: OUTCOMES },
  }),
  duration: defineHistogram<EventLabels>({
    name: "jairco_event_duration_seconds",
    help: "Time a handler took to handle an event",
    labels: { event: "any", handler: "any" },
    buckets: BUCKETS,
  }),
};

export const TaskMetrics = {
  total: defineCounter<{ task: string; outcome: Outcome }>({
    name: "jairco_task_runs_total",
    help: "Runs of scheduled tasks",
    labels: { task: "any", outcome: OUTCOMES },
  }),
  duration: defineHistogram<{ task: string }>({
    name: "jairco_task_duration_seconds",
    help: "Time a scheduled task took to run",
    labels: { task: "any" },
    buckets: BUCKETS,
  }),
};
