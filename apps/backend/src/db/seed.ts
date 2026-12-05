import { randomUUID } from 'node:crypto';
import { PasswordHasher } from '../auth/password-hasher.js';
import type { Database } from './create-database.js';
import { comments, postLikes, posts, postTags, tags, users } from './schema.js';
import { commentBodies, people, seedPosts, tagList } from './seed-data.js';

export const SEED_PASSWORD = 'codeconnect123';

/** Deterministic pseudo-random numbers in [0, 1) (mulberry32). */
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const emailFor = (name: string) =>
  `${name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}@codeconnect.dev`;

/**
 * Fills an empty feed with mock data. Does nothing when posts already exist.
 * Returns how many posts were created.
 */
export async function seedDatabase(db: Database): Promise<number> {
  const [existing] = await db.select({ id: posts.id }).from(posts).limit(1);
  if (existing) {
    return 0;
  }

  const passwordHash = await new PasswordHasher().hash(SEED_PASSWORD);
  const random = seededRandom(42);
  const integer = (max: number) => Math.floor(random() * (max + 1));
  const hour = 60 * 60 * 1000;
  const now = Date.now();

  db.transaction((tx) => {
    // People may have registered with a seed email before: reuse them.
    tx.insert(users)
      .values(
        people.map((name) => ({
          id: randomUUID(),
          name,
          email: emailFor(name),
          passwordHash,
          createdAt: new Date(now),
        })),
      )
      .onConflictDoNothing()
      .run();
    const userRows = tx
      .select({ id: users.id, email: users.email })
      .from(users)
      .all();
    const userIds = people.map(
      (name) => userRows.find((user) => user.email === emailFor(name))!.id,
    );

    tx.insert(tags)
      .values(tagList.map(([slug, name]) => ({ id: randomUUID(), slug, name })))
      .onConflictDoNothing()
      .run();
    const tagIds = new Map(
      tx
        .select()
        .from(tags)
        .all()
        .map((tag) => [tag.slug, tag.id]),
    );

    seedPosts.forEach((post, position) => {
      const id = randomUUID();
      const createdAt = now - (position + 1) * 7 * hour;
      tx.insert(posts)
        .values({
          id,
          authorId: userIds[post.author],
          title: post.title,
          description: post.description,
          thumbnailUrl: post.thumbnail,
          sharesCount: integer(20),
          createdAt: new Date(createdAt),
        })
        .run();
      tx.insert(postTags)
        .values(
          post.tags.map((slug) => ({ postId: id, tagId: tagIds.get(slug)! })),
        )
        .run();

      for (const userId of userIds) {
        if (random() < 0.5) {
          tx.insert(postLikes)
            .values({
              postId: id,
              userId,
              createdAt: new Date(createdAt + hour),
            })
            .run();
        }
      }
      const total = integer(4);
      for (let i = 0; i < total; i++) {
        tx.insert(comments)
          .values({
            id: randomUUID(),
            postId: id,
            authorId: userIds[integer(userIds.length - 1)],
            body: commentBodies[integer(commentBodies.length - 1)],
            createdAt: new Date(createdAt + (i + 1) * 60_000),
          })
          .run();
      }
    });
  });

  return seedPosts.length;
}
