import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPoolConfig, isDatabaseConfigured } from './index.ts';

test('isDatabaseConfigured recognizes DATABASE_URL, POSTGRES_URL, and SQL_* env vars', () => {
  const prev = { ...process.env };
  try {
    delete process.env.DATABASE_URL;
    delete process.env.POSTGRES_URL;
    delete process.env.POSTGRES_PRISMA_URL;
    delete process.env.SQL_HOST;
    delete process.env.SQL_DB_NAME;
    delete process.env.SQL_USER;
    assert.equal(isDatabaseConfigured(), false);

    process.env.DATABASE_URL = 'postgresql://user:pass@db.example.com:5432/filerize?sslmode=require';
    assert.equal(isDatabaseConfigured(), true);
    const cfg = buildPoolConfig();
    assert.equal(cfg.connectionString, process.env.DATABASE_URL);
    assert.ok(cfg.ssl);

    delete process.env.DATABASE_URL;
    process.env.POSTGRES_URL = 'postgresql://user:pass@db.example.com:5432/filerize';
    assert.equal(isDatabaseConfigured(), true);

    delete process.env.POSTGRES_URL;
    process.env.SQL_HOST = '127.0.0.1';
    process.env.SQL_DB_NAME = 'filerize';
    process.env.SQL_USER = 'postgres';
    assert.equal(isDatabaseConfigured(), true);
  } finally {
    process.env = prev;
  }
});
