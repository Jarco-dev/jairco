import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export const WelcomeMessages = defineCounter<{ outcome: "sent" | "failed" }>({
  name: "jairco_welcome_messages_total",
  help: "Welcome messages for new members",
  labels: { outcome: ["sent", "failed"] },
});
