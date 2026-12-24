import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";

export const nl: TranslationCatalog = {
  errors: {
    title: {
      ValidationFailed: "Er klopt iets niet aan je invoer",
      NotFound: "Ik kon niet vinden wat je zocht",
      Unauthorized:
        "Je hebt niet de rechten die nodig zijn om dit te kunnen doen",
      Conflict: "Dat conflicteert met iets dat al bestaat",
      Expired: "Dit is verlopen, voer het commando opnieuw uit",
      InternalError: "Er ging iets mis, probeer het alstublieft nog een keer",
    },
  },
  shared: {
    guildOnlyError: "Dit is niet beschikbaar buiten servers",
  },
  commandsConfig: {
    utils: {
      name: "utils",
      description: "Algemene behulpzame commands",
    },
  },
  commands: {
    ping: {
      builder: {
        name: "ping",
        description: "Bekijk de bots reactie tijd",
        explain: {
          name: "uitleg",
          description: "Leg uit wat de reactie tijden betekenen",
        },
      },
      result: {
        title: "Ping resultaat",
        description: "💟 Hartslag: {{heartbeat}}",
      },
      explanation: {
        title: "Ping uitleg",
        description:
          "💟 Hartslag: De connectie tussen de bot en de discord api servers",
      },
    },
  },
};
