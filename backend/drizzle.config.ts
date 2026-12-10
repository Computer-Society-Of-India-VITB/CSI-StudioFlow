import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: (globalThis as { process?: { env?: Record<string, string> } }).process?.env?.DATABASE_URL ?? '',
  },
});
