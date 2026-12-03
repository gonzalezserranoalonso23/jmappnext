import postgres from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '@/db/schema';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let client: ReturnType<typeof postgres> | undefined;

function isValidPostgresUrl(value: string | undefined): value is string {
  if (!value || value === '[SENSITIVE]') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'postgres:' || url.protocol === 'postgresql:';
  } catch {
    return false;
  }
}

export function hasPostgres() {
  return isValidPostgresUrl(connectionString);
}

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (!isValidPostgresUrl(connectionString))
    throw new Error('POSTGRES_URL o DATABASE_URL no contiene una URL PostgreSQL válida');
  if (!client)
    client = postgres(connectionString, {
      prepare: false,
      connection: { TimeZone: 'America/Mexico_City' },
    });
  return drizzle(client, { schema });
}
