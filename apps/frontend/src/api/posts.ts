import { deleteResource, getJson, postJson, putResource } from './client.ts'

export type Sort = 'recent' | 'popular'

export type Author = { id: string; name: string }

export type Tag = { slug: string; name: string }

export type Post = {
  id: string
  title: string
  description: string
  thumbnailUrl: string | null
  createdAt: string
  author: Author
  tags: Tag[]
  likesCount: number
  commentsCount: number
  sharesCount: number
  likedByMe: boolean
}

export type Comment = { id: string; body: string; createdAt: string; author: Author }

export type Page<T> = { items: T[]; page: number; limit: number; total: number }

export type PostFilters = { q: string; tags: string[]; sort: Sort; page: number }

export function listPosts({ q, tags, sort, page }: PostFilters) {
  const params = new URLSearchParams({ sort, page: String(page) })
  if (q) params.set('q', q)
  if (tags.length) params.set('tags', tags.join(','))
  return getJson<Page<Post>>(`/posts?${params}`)
}

export const listTags = () => getJson<Tag[]>('/tags')

export const likePost = (id: string) => putResource(`/posts/${id}/likes/me`)

export const unlikePost = (id: string) => deleteResource(`/posts/${id}/likes/me`)

export const listComments = (id: string) =>
  getJson<Page<Comment>>(`/posts/${id}/comments?limit=50`)

export const createComment = (id: string, body: string) =>
  postJson<Comment>(`/posts/${id}/comments`, { body })
