import {
  defineCounter,
  defineGauge,
} from "@/shared/application/interfaces/Metrics.ts";

export const VoiceChannelsCreated = defineCounter<{
  outcome: "created" | "failed";
}>({
  name: "jairco_voice_channels_created_total",
  help: "Personal voice channels created",
  labels: { outcome: ["created", "failed"] },
});

export const VoiceChannels = defineGauge({
  name: "jairco_voice_channels",
  help: "Personal voice channels that exist right now",
  labels: {},
});

export const VoiceJoinRequests = defineCounter({
  name: "jairco_voice_join_requests_total",
  help: "Requests to join a personal voice channel",
  labels: {},
});

export const VoiceJoinRequestAnswers = defineCounter<{
  answer: "accept" | "deny" | "ban";
}>({
  name: "jairco_voice_join_request_answers_total",
  help: "Answers to requests to join a personal voice channel",
  labels: { answer: ["accept", "deny", "ban"] },
});
