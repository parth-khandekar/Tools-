import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

declare global {
  var _postgresPool: Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env['SQL_HOST']?.trim() &&
      process.env['SQL_DB_NAME']?.trim() &&
      process.env['SQL_USER']?.trim(),
  );
}

export const createPool = () => {
  if (!global._postgresPool) {
    const portRaw = process.env['SQL_PORT']?.trim();
    const port = portRaw ? Number(portRaw) : undefined;
    const useSsl = process.env['SQL_SSL'] === 'true';

    global._postgresPool = new Pool({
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
      max: process.env['VERCEL'] ? 3 : 10,
      connectionTimeoutMillis: process.env['VERCEL'] ? 7000 : 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
