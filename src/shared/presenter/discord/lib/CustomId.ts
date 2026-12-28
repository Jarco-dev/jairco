import { AppError } from "@/shared/kernel/errors/AppError.ts";

export class CustomId {
  static readonly SEPARATOR = ":";
  static readonly MAX_LENGTH = 100;

  private constructor(
    readonly encoded: string,
    readonly name: string,
    readonly stateId?: string,
  ) {}

  static encode(name: string, stateId?: string): CustomId {
    const customId = stateId ? [name, stateId].join(CustomId.SEPARATOR) : name;
    if (customId.length > CustomId.MAX_LENGTH) {
      throw AppError.internal(
        `[CustomId] "${customId}" is ${customId.length} characters, max is ${CustomId.MAX_LENGTH}`,
      );
    }
    return new CustomId(customId, name, stateId);
  }

  static decode(customId: string): CustomId {
    const [name, stateId] = customId.split(CustomId.SEPARATOR);
    if (!name) {
      throw AppError.notFound("Missing name in customId", { customId });
    }

    return new CustomId(customId, name, stateId ?? undefined);
  }
}
