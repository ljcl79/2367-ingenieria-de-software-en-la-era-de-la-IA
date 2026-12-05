import { join } from 'node:path';
import { getDatabaseUrl } from './database-url.js';

describe('getDatabaseUrl', () => {
  it('uses DATABASE_URL when set', () => {
    expect(
      getDatabaseUrl({ DATABASE_URL: '/data/app.db', NODE_ENV: 'production' }),
    ).toBe('/data/app.db');
  });

  it('requires DATABASE_URL in production', () => {
    expect(() => getDatabaseUrl({ NODE_ENV: 'production' })).toThrow(
      'DATABASE_URL is required',
    );
  });

  it("defaults to the user's data folder in development", () => {
    expect(getDatabaseUrl({ LOCALAPPDATA: 'local' })).toBe(
      join('local', 'code-connect', 'dev.db'),
    );
  });
});
