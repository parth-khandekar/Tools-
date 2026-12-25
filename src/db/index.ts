import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.js';

declare global {
  var _postgresPool: Pool | undefined;
  var _postgresSchemaReady: Promise<void> | null | undefined;
}

function getConnectionString(): string | undefined {
  const candidates = [
    process.env['DATABASE_URL'],
    process.env['POSTGRES_URL'],
    process.env['POSTGRES_PRISMA_URL'],
  ];
  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

export function isDatabaseConfigured(): boolean {
  if (getConnectionString()) return true;
  return Boolean(
    process.env['SQL_HOST']?.trim() &&
      process.env['SQL_DB_NAME']?.trim() &&
      process.env['SQL_USER']?.trim(),
  );
}

export function buildPoolConfig(): PoolConfig {
  const connectionString = getConnectionString();
  const base: PoolConfig = {
    max: process.env['VERCEL'] ? 3 : 10,
    connectionTimeoutMillis: process.env['VERCEL'] ? 7000 : 15000,
  };

  if (connectionString) {
    const wantsSsl =
      process.env['SQL_SSL'] === 'true' ||
      /sslmode=(require|verify-ca|verify-full)/i.test(connectionString);
    return {
      ...base,
      connectionString,
      ...(wantsSsl
        ? {
            ssl: {
              rejectUnauthorized: process.env['SQL_SSL_REJECT_UNAUTHORIZED'] === 'true',
            },
          }
        : {}),
    };
  }

  const portRaw = process.env['SQL_PORT']?.trim();
  const port = portRaw ? Number(portRaw) : undefined;
  const useSsl = process.env['SQL_SSL'] === 'true';

  return {
    ...base,
    host: process.env['SQL_HOST'],
    ...(port && Number.isInteger(port) ? { port } : {}),
    user: process.env['SQL_USER'],
    password: process.env['SQL_PASSWORD'],
    database: process.env['SQL_DB_NAME'],
    ...(useSsl
      ? {
          ssl: {
            rejectUnauthorized: process.env['SQL_SSL_REJECT_UNAUTHORIZED'] !== 'false',
          },
        }
      : {}),
  };
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(buildPoolConfig());

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });

export async function ensureDatabaseSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!global._postgresSchemaReady) {
    global._postgresSchemaReady = (async () => {
      const check = await pool.query<{
        users_tbl: string | null;
        prefs_tbl: string | null;
        history_tbl: string | null;
        feedback_tbl: string | null;
      }>(
        `SELECT
          to_regclass('public.users')::text AS users_tbl,
          to_regclass('public.user_preferences')::text AS prefs_tbl,
          to_regclass('public.tool_history')::text AS history_tbl,
          to_regclass('public.feedback')::text AS feedback_tbl`,
      );
      const row = check.rows[0];
      if (row?.users_tbl && row?.prefs_tbl && row?.history_tbl && row?.feedback_tbl) {
        return;
      }

      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          uid TEXT NOT NULL UNIQUE,
          email TEXT NOT NULL,
          full_name TEXT NOT NULL DEFAULT '',
          password_hash TEXT,
          avatar_url TEXT,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
        ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;

        CREATE TABLE IF NOT EXISTS user_preferences (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
          theme TEXT NOT NULL DEFAULT 'system',
          language TEXT NOT NULL DEFAULT 'en',
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS tool_history (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          tool_slug TEXT NOT NULL,
          tool_name TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS feedback (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          tool_slug TEXT NOT NULL,
          rating INTEGER NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      global._postgresSchemaReady = null;
      throw err;
    });
  }
  await global._postgresSchemaReady;
}
