import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * In development the database defaults to the user's data folder, so synced
 * folders (OneDrive, Dropbox) can't lock or corrupt it.
 */
export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  if (env.DATABASE_URL) {
    return env.DATABASE_URL;
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is required in production');
  }
  const dataDir = env.LOCALAPPDATA ?? join(homedir(), '.local', 'share');
  return join(dataDir, 'code-connect', 'dev.db');
}
