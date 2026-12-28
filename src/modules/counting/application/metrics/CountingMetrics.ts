import type { SubmitCountOutput } from "@/modules/counting/application/dtos/SubmitCountDto.ts";
import {
  defineCounter,
  defineGauge,
} from "@/shared/application/interfaces/Metrics.ts";

export const CountingSubmissions = defineCounter<{
  outcome: Exclude<SubmitCountOutput["type"], "ignored">;
}>({
  name: "jairco_counting_submissions_total",
  help: "Messages in counting channels. Rejected messages are deleted and do not end the streak",
  labels: { outcome: ["correct", "incorrect", "rejected"] },
});

export const CountingBlacklistAdditions = defineCounter({
  name: "jairco_counting_blacklist_additions_total",
  help: "Users added to a counting blacklist, by hand or for changing their count",
  labels: {},
});

export const CountingCurrentCount = defineGauge({
  name: "jairco_counting_current_count",
  help: "Current count, of the server with the highest one",
  labels: {},
});
