import { z } from "zod";
import { defineState } from "@/shared/application/interfaces/State.ts";

export const SETTINGS_PAGES = [
  "counting",
  "wordSnake",
  "cringe",
  "welcome",
  "calendar",
  "stickerFilter",
  "reminders",
  "voiceChannels",
  "language",
  "groups",
] as const;

export type SettingsPage = (typeof SETTINGS_PAGES)[number];

const schema = z.object({
  ownerId: z.string(),
  page: z.enum(["overview", ...SETTINGS_PAGES]),
  /** The page number, for settings with more items than fit in one message. */
  index: z.number(),
  /** The blacklist entry, reminder or group that is being viewed. */
  selectedId: z.number().nullable(),
  /** The user whose groups are being viewed. */
  memberId: z.string().nullable(),
  groupTab: z.enum(["roles", "users", "permissions"]),
  /** What the select menu showed, to know what was removed from it. */
  shownIds: z.array(z.string()),
  isDeleting: z.boolean(),
});

export type SettingsPanelData = z.infer<typeof schema>;

export const SettingsPanelState = defineState<SettingsPanelData>({
  name: "settingsPanel",
  schema,
  ttlSeconds: 60 * 60,
});

export const EMPTY_SELECTION = {
  index: 0,
  selectedId: null,
  memberId: null,
  groupTab: "roles",
  shownIds: [],
  isDeleting: false,
} satisfies Partial<SettingsPanelData>;
