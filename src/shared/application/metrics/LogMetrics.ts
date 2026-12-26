import type { LogLevel } from "@/shared/application/interfaces/Logger.ts";
import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export type LogLevelName = keyof typeof LogLevel;

export const LogMessages = defineCounter<{ level: LogLevelName }>({
  name: "jairco_log_messages_total",
  help: "Logged messages, including levels that aren't printed",
  labels: { level: ["VERBOSE", "DEBUG", "INFO", "WARN", "ERROR"] },
});
