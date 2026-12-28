export const VOICE_CHANNEL_RULES = {
  /** Discord's limit for channel names. */
  MAX_NAME_LENGTH: 100,
  USER_PLACEHOLDER: "{{user}}",
  DEFAULT_NAME_TEMPLATE: "🔊 {{user}}",
  /** Discord's limit for voice channels, 0 means unlimited. */
  MAX_USER_LIMIT: 99,
  MAX_CLAIM_DELAY_MINUTES: 60,
  /** For each list, because that is what fits in a select menu. */
  MAX_MEMBERS_PER_ACCESS: 25,
  /** Discord's limit for renaming one channel. */
  MAX_RENAMES: 2,
  RENAME_WINDOW_SECONDS: 10 * 60,
};
