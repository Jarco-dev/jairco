export interface SubmitWordInput {
  guildId: string;
  channelId: string;
  userId: string;
  content: string;
}

export type SubmitWordOutput =
  | {
      type:
        | "ignored"
        | "rejected"
        | "duplicate"
        | "invalidFirst"
        | "unavailable"
        | "correct";
    }
  | {
      type: "incorrect";
      length: number;
      previousHighest: number;
      /** Null when the letter was right, but it isn't an existing word. */
      wrongLetter: { word: string; expected: string } | null;
    };
