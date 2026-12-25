export const VOICE_ACCESS = ["admin", "whitelisted"] as const;

export type VoiceAccess = (typeof VOICE_ACCESS)[number];
