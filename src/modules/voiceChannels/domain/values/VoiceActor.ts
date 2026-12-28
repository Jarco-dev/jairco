/** Someone changing a voice channel. */
export interface VoiceActor {
  userId: string;
  /** Managers have the rights of the owner in every voice channel. */
  isManager: boolean;
}
