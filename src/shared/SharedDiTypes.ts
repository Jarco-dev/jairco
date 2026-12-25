export const SharedDiTypes = {
  Logger: Symbol.for("Logger"),
  DatabaseTransactionManager: Symbol.for("DatabaseTransactionManager"),
  KeyValueStore: Symbol.for("KeyValueStore"),
  IdGenerator: Symbol.for("IdGenerator"),
  CronSchedule: Symbol.for("CronSchedule"),
  DateProvider: Symbol.for("DateProvider"),
  envConfig: Symbol.for("envConfig"),
  Translator: Symbol.for("Translator"),
} as const;
