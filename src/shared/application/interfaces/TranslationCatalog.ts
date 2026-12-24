import type { AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";

export interface TranslationCatalog {
  errors: { title: Record<AppErrorCodes, string> };
  shared: {
    guildOnlyError: string;
  };
  commandsConfig: {
    utils: { name: string; description: string };
  };
  commands: {
    ping: {
      builder: {
        name: string;
        description: string;
        explain: { name: string; description: string };
      };
      result: { title: string; description: string };
      explanation: { title: string; description: string };
    };
  };
}
