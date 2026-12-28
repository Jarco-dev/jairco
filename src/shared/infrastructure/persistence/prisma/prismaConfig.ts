import "dotenv/config";
import { defineConfig } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

// Note that this can't use env via DI because it also runs using console commands
const {
  POSTGRES_DATABASE,
  POSTGRES_HOST,
  POSTGRES_PASSWORD,
  POSTGRES_PORT,
  POSTGRES_USER,
} = process.env;

export const DB_STRING = `postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DATABASE}`;

export default definePrismaConfig({
  orm: defineConfig({
    contract: "../../../../**/*.prisma",
    db: { connection: DB_STRING },
    migrations: { dir: "./migrations" },
    output: "./generated",
  }),
});
