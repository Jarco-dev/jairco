import { defineCounter } from "@/shared/application/interfaces/Metrics.ts";

export const StickerFilterDeletions = defineCounter({
  name: "jairco_sticker_filter_deletions_total",
  help: "Messages deleted by the sticker filter",
  labels: {},
});
