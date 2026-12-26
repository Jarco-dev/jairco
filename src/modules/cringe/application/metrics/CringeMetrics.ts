import type { AddCringeOutput } from "@/modules/cringe/application/dtos/CringeDto.ts";
import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export const CringeAttempts = defineCounter<{
  outcome: AddCringeOutput["type"];
}>({
  name: "jairco_cringe_attempts_total",
  help: "Attempts to add cringe to someone",
  labels: { outcome: ["added", "cooldown", "cantAddToSelf", "alreadyAdded"] },
});
