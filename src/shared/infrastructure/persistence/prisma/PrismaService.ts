import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import { injectable } from "inversify";
import type { Contract } from "@/shared/infrastructure/persistence/prisma/generated/contract.d.ts";
import contractJson from "@/shared/infrastructure/persistence/prisma/generated/contract.json" with {
  type: "json",
};
import { DB_STRING } from "@/shared/infrastructure/persistence/prisma/prismaConfig.ts";
import type {
  PrismaClient,
  PrismaModelName,
  PrismaRepository,
} from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

@injectable()
export class PrismaService {
  public client: PrismaClient;

  constructor() {
    this.client = postgres({
      contract: contractFromJson<Contract>(contractJson),
      url: DB_STRING,
    });
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  async disconnect(): Promise<void> {
    await this.client.close();
  }

  getRepository<T extends PrismaModelName>(model: T): PrismaRepository<T> {
    return this.client.orm.public[model];
  }
}
