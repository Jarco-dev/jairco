import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export const CalendarEventsCreated = defineCounter({
  name: "jairco_calendar_events_created_total",
  help: "Events added to a calendar",
  labels: {},
});

export const CalendarEventsDeleted = defineCounter<{
  reason: "manual" | "expired";
}>({
  name: "jairco_calendar_events_deleted_total",
  help: "Events removed from a calendar, by hand or because they are over",
  labels: { reason: ["manual", "expired"] },
});
