import { NotFoundException } from '@nestjs/common';
import { createDatabase, Database } from '../db/create-database.js';
import { users } from '../db/schema.js';
import { seedDatabase } from '../db/seed.js';
import { PostsService } from './posts.service.js';
import { listPostsSchema } from './schemas.js';

const unknownId = '00000000-0000-4000-8000-000000000000';

describe('PostsService', () => {
  let db: Database;
  let service: PostsService;
  const userId = 'reader';

  beforeEach(async () => {
    db = createDatabase(':memory:');
    await seedDatabase(db);
    await db.insert(users).values({
      id: userId,
      name: 'Reader',
      email: 'reader@example.com',
      passwordHash: 'x',
      createdAt: new Date(),
    });
    service = new PostsService(db);
  });

  afterEach(() => {
    db.$client.close();
  });

  const list = (query: object = {}, user?: string) =>
    service.list(listPostsSchema.parse(query), user);

  it('paginates, newest first', async () => {
    const first = await list();
    const last = await list({ page: 3 });

    expect(first).toMatchObject({ page: 1, limit: 6, total: 14 });
    expect(first.items).toHaveLength(6);
    expect(first.items[0].title).toBe(
      'Sistema de diseño minimalista para apps móviles',
    );
    expect(last.items).toHaveLength(2);
  });

  it('searches title and description, taking wildcards literally', async () => {
    await expect(list({ q: 'DRIZZLE' })).resolves.toMatchObject({ total: 1 });
    await expect(list({ q: '%' })).resolves.toMatchObject({ total: 0 });
  });

  it('keeps only posts with every requested tag', async () => {
    const { items, total } = await list({
      tags: 'react,accesibilidad',
      limit: 50,
    });

    expect(total).toBe(2);
    for (const post of items) {
      expect(post.tags.map((tag) => tag.slug)).toEqual(
        expect.arrayContaining(['react', 'accesibilidad']),
      );
    }
  });

  it('sorts by likes when popular', async () => {
    const { items } = await list({ sort: 'popular', limit: 50 });
    const likes = items.map((post) => post.likesCount);

    expect(likes).toEqual([...likes].sort((a, b) => b - a));
    expect(likes[0]).toBeGreaterThan(0);
  });

  it('likes and unlikes idempotently', async () => {
    const [{ id, likesCount }] = (await list()).items;

    await service.like(id, userId);
    await service.like(id, userId);
    expect((await list({}, userId)).items[0]).toMatchObject({
      likedByMe: true,
      likesCount: likesCount + 1,
    });
    expect((await list()).items[0].likedByMe).toBe(false);

    await service.unlike(id, userId);
    await service.unlike(id, userId);
    expect((await list({}, userId)).items[0]).toMatchObject({
      likedByMe: false,
      likesCount,
    });
  });

  it('adds a comment at the end of the list', async () => {
    const [{ id, commentsCount }] = (await list()).items;

    await service.addComment(id, userId, { body: 'Hola' });

    const { items, total } = await service.listComments(id, {
      page: 1,
      limit: 50,
    });
    expect(total).toBe(commentsCount + 1);
    expect(items.at(-1)).toMatchObject({
      body: 'Hola',
      author: { id: userId, name: 'Reader' },
    });
  });

  it('rejects unknown posts', async () => {
    await expect(service.like(unknownId, userId)).rejects.toThrow(
      NotFoundException,
    );
    await expect(
      service.addComment(unknownId, userId, { body: 'Hola' }),
    ).rejects.toThrow(NotFoundException);
  });
});
