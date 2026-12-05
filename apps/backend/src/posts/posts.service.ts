import { randomUUID } from 'node:crypto';
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, count, desc, eq, inArray, or, sql, SQL } from 'drizzle-orm';
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core';
import type { Database } from '../db/create-database.js';
import {
  comments,
  postLikes,
  posts,
  postTags,
  tags,
  users,
} from '../db/schema.js';
import type {
  CommentResponse,
  CreateCommentInput,
  ListPostsQuery,
  Page,
  PaginationQuery,
  PostResponse,
  TagResponse,
} from './schemas.js';

@Injectable()
export class PostsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async list(
    { q, tags: slugs, sort, page, limit }: ListPostsQuery,
    userId?: string,
  ): Promise<Page<PostResponse>> {
    const where = and(
      q
        ? or(contains(posts.title, q), contains(posts.description, q))
        : undefined,
      slugs.length > 0 ? this.hasAllTags(slugs) : undefined,
    );

    const likes = this.db
      .select({ postId: postLikes.postId, total: count().as('likes_total') })
      .from(postLikes)
      .groupBy(postLikes.postId)
      .as('likes');
    const likesCount = sql`coalesce(${likes.total}, 0)`.mapWith(Number);

    const rows = await this.db
      .select({
        id: posts.id,
        title: posts.title,
        description: posts.description,
        thumbnailUrl: posts.thumbnailUrl,
        sharesCount: posts.sharesCount,
        createdAt: posts.createdAt,
        authorId: users.id,
        authorName: users.name,
        likesCount,
      })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.authorId))
      .leftJoin(likes, eq(likes.postId, posts.id))
      .where(where)
      .orderBy(
        ...(sort === 'popular' ? [desc(likesCount)] : []),
        desc(posts.createdAt),
        asc(posts.id),
      )
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(posts)
      .where(where);

    const ids = rows.map((row) => row.id);
    const tagRows = await this.db
      .select({ postId: postTags.postId, name: tags.name, slug: tags.slug })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(inArray(postTags.postId, ids))
      .orderBy(asc(tags.name));
    const commentRows = await this.db
      .select({ postId: comments.postId, total: count() })
      .from(comments)
      .where(inArray(comments.postId, ids))
      .groupBy(comments.postId);
    const likedRows = userId
      ? await this.db
          .select({ postId: postLikes.postId })
          .from(postLikes)
          .where(
            and(eq(postLikes.userId, userId), inArray(postLikes.postId, ids)),
          )
      : [];

    const commentsByPost = new Map(commentRows.map((r) => [r.postId, r.total]));
    const liked = new Set(likedRows.map((r) => r.postId));

    const items = rows.map(
      ({ authorId, authorName, createdAt, ...post }): PostResponse => ({
        ...post,
        createdAt: createdAt.toISOString(),
        author: { id: authorId, name: authorName },
        tags: tagRows
          .filter((tag) => tag.postId === post.id)
          .map(({ name, slug }) => ({ name, slug })),
        commentsCount: commentsByPost.get(post.id) ?? 0,
        likedByMe: liked.has(post.id),
      }),
    );
    return { items, page, limit, total };
  }

  async listTags(): Promise<TagResponse[]> {
    return this.db.select().from(tags).orderBy(asc(tags.name));
  }

  /** Idempotent: liking twice keeps a single like. */
  async like(postId: string, userId: string): Promise<void> {
    await this.assertPostExists(postId);
    await this.findAuthor(userId);
    await this.db
      .insert(postLikes)
      .values({ postId, userId, createdAt: new Date() })
      .onConflictDoNothing();
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.db
      .delete(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
  }

  async listComments(
    postId: string,
    { page, limit }: PaginationQuery,
  ): Promise<Page<CommentResponse>> {
    await this.assertPostExists(postId);
    const where = eq(comments.postId, postId);
    const rows = await this.db
      .select({
        id: comments.id,
        body: comments.body,
        createdAt: comments.createdAt,
        authorId: users.id,
        authorName: users.name,
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .where(where)
      .orderBy(asc(comments.createdAt), asc(comments.id))
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(comments)
      .where(where);

    const items = rows.map(
      ({ id, body, createdAt, authorId, authorName }): CommentResponse => ({
        id,
        body,
        createdAt: createdAt.toISOString(),
        author: { id: authorId, name: authorName },
      }),
    );
    return { items, page, limit, total };
  }

  async addComment(
    postId: string,
    authorId: string,
    { body }: CreateCommentInput,
  ): Promise<CommentResponse> {
    await this.assertPostExists(postId);
    const author = await this.findAuthor(authorId);
    const id = randomUUID();
    const createdAt = new Date();
    await this.db
      .insert(comments)
      .values({ id, postId, authorId, body, createdAt });
    return { id, body, createdAt: createdAt.toISOString(), author };
  }

  private hasAllTags(slugs: string[]): SQL {
    const matching = this.db
      .select({ postId: postTags.postId })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(inArray(tags.slug, slugs))
      .groupBy(postTags.postId)
      .having(eq(count(), slugs.length));
    return inArray(posts.id, matching);
  }

  private async assertPostExists(id: string): Promise<void> {
    const [post] = await this.db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    if (!post) {
      throw new NotFoundException('Post not found');
    }
  }

  /** A valid token can outlive its user. */
  private async findAuthor(id: string) {
    const [user] = await this.db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }
    return user;
  }
}

/** Case-insensitive (ASCII) substring match that takes `%` and `_` literally. */
function contains(column: SQLiteColumn, text: string) {
  return sql`instr(lower(${column}), lower(${text})) > 0`;
}
