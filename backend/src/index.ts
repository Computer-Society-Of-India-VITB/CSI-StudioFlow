import { Hono } from 'hono';
import { createDb } from './db';
import { sql } from 'drizzle-orm';

type Bindings = {
  HYPERDRIVE: Hyperdrive;
};

const app = new Hono<{ Bindings: Bindings }>();

// Basic backend health check
app.get('/', (c) => {
  return c.text('CSI Backend is running!');
});

// Backend health check
app.get('/api/health', (c) => {
  return c.json({
    status: 'success',
    message: 'CSI Backend is running',
    timestamp: new Date().toISOString(),
  });
});

// Database connection health check
app.get('/api/db-health', async (c) => {
  const { db, client } = createDb(
    c.env.HYPERDRIVE.connectionString
  );

  try {
    await db.execute(sql`SELECT 1`);

    return c.json({
      status: 'success',
      message: 'Supabase database connected successfully!',
    });
  } catch (error) {
    console.error('Database connection failed:', error);

    return c.json({
      status: 'error',
      message: 'Database connection failed',
    }, 500);
  } finally {
    await client.end();
  }
});

export default app;