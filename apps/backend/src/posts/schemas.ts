import { z } from 'zod';

const paginationShape = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
};

export const postIdSchema = z.uuid();

export const listPostsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  /** Comma-separated tag slugs; a post must have all of them. */
  tags: z
    .string()
    .max(200)
    .optional()
    .transform((value) => [...new Set(value?.split(',').filter(Boolean))]),
  sort: z.enum(['recent', 'popular']).default('recent'),
  ...paginationShape,
});
export type ListPostsQuery = z.infer<typeof listPostsSchema>;

export const paginationSchema = z.object(paginationShape);
export type PaginationQuery = z.infer<typeof paginationSchema>;

export const createCommentSchema = z.object({
  body: z.string().trim().min(1).max(1000).meta({ example: '¡Buen trabajo!' }),
});
export type CreateCommentInput = z.infer<typeof createCommentSchema>;

const authorSchema = z.object({ id: z.uuid(), name: z.string() });

export const tagResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
});
export type TagResponse = z.infer<typeof tagResponseSchema>;
export const tagListResponseSchema = z.array(tagResponseSchema);

export const postResponseSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  thumbnailUrl: z.string().nullable(),
  createdAt: z.iso.datetime(),
  author: authorSchema,
  tags: z.array(z.object({ name: z.string(), slug: z.string() })),
  likesCount: z.number().int(),
  commentsCount: z.number().int(),
  sharesCount: z.number().int(),
  likedByMe: z.boolean(),
});
export type PostResponse = z.infer<typeof postResponseSchema>;

export const commentResponseSchema = z.object({
  id: z.uuid(),
  body: z.string(),
  createdAt: z.iso.datetime(),
  author: authorSchema,
});
export type CommentResponse = z.infer<typeof commentResponseSchema>;

function pageOf<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
  });
}
export const postPageResponseSchema = pageOf(postResponseSchema);
export const commentPageResponseSchema = pageOf(commentResponseSchema);

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}
