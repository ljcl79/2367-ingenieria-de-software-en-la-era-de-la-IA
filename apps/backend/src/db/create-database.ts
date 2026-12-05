import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import BetterSqlite3 from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

// Same relative path from src/db and from dist/db.
const migrationsFolder = join(import.meta.dirname, '../../drizzle');

/** Opens the SQLite database (a file path or `:memory:`) and migrates it. */
export function createDatabase(url: string) {
  if (url !== ':memory:') {
    mkdirSync(dirname(url), { recursive: true });
  }
  const client = new BetterSqlite3(url);
  client.pragma('journal_mode = WAL');
  client.pragma('busy_timeout = 5000');
  client.pragma('foreign_keys = ON');

  const db = drizzle({ client });
  migrate(db, { migrationsFolder });
  return db;
}

export type Database = ReturnType<typeof createDatabase>;
