import { Logger } from '@nestjs/common';

export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  if (env.JWT_SECRET) {
    return env.JWT_SECRET;
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }
  new Logger('Auth').warn('JWT_SECRET not set: using the development secret');
  return 'development-only-secret-do-not-use-in-production';
}
