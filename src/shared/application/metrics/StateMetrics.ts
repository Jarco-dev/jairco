import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export const StateLookups = defineCounter<{
  state: string;
  result: "hit" | "miss";
}>({
  name: "jairco_state_lookups_total",
  help: "Lookups of short-lived state. A miss is state that expired or never existed",
  labels: { state: "any", result: ["hit", "miss"] },
});
