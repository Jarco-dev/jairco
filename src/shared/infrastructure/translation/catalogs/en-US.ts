import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";

export const enUS: TranslationCatalog = {
  errors: {
    title: {
      ValidationFailed: "Something about your input wasn't valid",
      NotFound: "I couldn't find what you were looking for",
      Unauthorized: "You don't have the permissions required to do this",
      Conflict: "That conflicts with something that already exists",
      Expired: "This has expired, please run the command again",
      InternalError: "Something went wrong, please try again",
    },
  },
  shared: {
    guildOnlyError: "This is unavailable outside of servers",
  },
  commandsConfig: {
    utils: {
      name: "utils",
      description: "Generic utilities",
    },
  },
  commands: {
    ping: {
      builder: {
        name: "ping",
        description: "Check the bots response time",
        explain: {
          name: "explain",
          description: "Explain what the response times mean",
        },
      },
      result: {
        title: "Ping result",
        description: "💟 Heartbeat: {{heartbeat}}ms",
      },
      explanation: {
        title: "Ping explanation",
        description:
          "💟 Heartbeat: Heartbeat: The delay between the bot and the discord api servers",
      },
    },
  },
};
