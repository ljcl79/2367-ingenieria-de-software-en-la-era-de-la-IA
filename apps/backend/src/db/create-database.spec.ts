import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDatabase } from './create-database.js';
import { users } from './schema.js';

describe('createDatabase', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'code-connect-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('creates missing folders, migrates and enables WAL', async () => {
    const db = createDatabase(join(dir, 'nested', 'app.db'));

    await expect(db.select().from(users)).resolves.toEqual([]);
    expect(db.$client.pragma('journal_mode', { simple: true })).toBe('wal');
    db.$client.close();
  });

  it('can reopen an already migrated database', () => {
    const url = join(dir, 'app.db');
    createDatabase(url).$client.close();

    expect(() => createDatabase(url).$client.close()).not.toThrow();
  });
});
