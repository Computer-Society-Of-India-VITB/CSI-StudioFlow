import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

export function createDb(connectionString: string) {
  const client = postgres(connectionString, {
    max: 5,
    prepare: false,
  });

  const db = drizzle(client);

  return { db, client };
}