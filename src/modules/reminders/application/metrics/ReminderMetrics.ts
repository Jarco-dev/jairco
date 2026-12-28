import {
  defineCounter,
  defineGauge,
} from "@/shared/application/interfaces/Metrics.ts";

export const RemindersSent = defineCounter<{ outcome: "sent" | "failed" }>({
  name: "jairco_reminders_sent_total",
  help: "Reminders that were due",
  labels: { outcome: ["sent", "failed"] },
});

export const Reminders = defineGauge({
  name: "jairco_reminders",
  help: "Stored reminders, also in servers where reminders are disabled",
  labels: {},
});
