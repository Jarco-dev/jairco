import type { Scalars } from "@prisma/orm-postgres/components/runtime";
import type {
  PostgresClient,
  PostgresTransactionContext,
} from "@prisma/orm-postgres/runtime";
import type {
  Contract,
  models,
} from "@/shared/infrastructure/persistence/prisma/generated/contract.d.ts";

export type PrismaClient = PostgresClient<Contract>;
export type PrismaTransactionClient = PostgresTransactionContext<Contract>;

export type PrismaModelName = keyof typeof models.public;
export type PrismaRow<T extends PrismaModelName> = Scalars<
  (typeof models.public)[T]
>;
export type PrismaRepository<T extends PrismaModelName> =
  PrismaClient["orm"]["public"][T];
