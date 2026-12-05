import { createDatabase } from './create-database.js';
import { posts, users } from './schema.js';
import { seedDatabase } from './seed.js';

describe('seedDatabase', () => {
  it('fills an empty database once', async () => {
    const db = createDatabase(':memory:');

    await expect(seedDatabase(db)).resolves.toBe(14);
    await expect(seedDatabase(db)).resolves.toBe(0);

    await expect(db.$count(posts)).resolves.toBe(14);
    await expect(db.$count(users)).resolves.toBe(6);
    const rows = await db.select().from(posts);
    expect(rows.some((post) => post.thumbnailUrl === null)).toBe(true);
    db.$client.close();
  });
});
