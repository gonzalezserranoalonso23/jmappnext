import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "@/db/schema";

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let client: ReturnType<typeof postgres> | undefined;

export function hasPostgres() { return Boolean(connectionString); }

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  if (!client) client = postgres(connectionString, { prepare: false });
  return drizzle(client, { schema });
}
