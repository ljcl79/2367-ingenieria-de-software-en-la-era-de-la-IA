import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    env: { JWT_SECRET: 'test-only-secret', DATABASE_URL: ':memory:' },
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
