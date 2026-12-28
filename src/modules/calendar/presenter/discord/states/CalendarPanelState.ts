import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

const schema = z.object({
  ownerId: z.string(),
  includeOld: z.boolean(),
  page: z.number(),
});

export type CalendarPanelData = z.infer<typeof schema>;

export const CalendarPanelState = defineState<CalendarPanelData>({
  name: "calendarPanel",
  schema,
  ttlSeconds: 60 * 60,
});
