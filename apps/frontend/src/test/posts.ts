import type { Post } from '../api/posts.ts'

export function makePost(overrides: Partial<Post> = {}): Post {
  return {
    id: 'p1',
    title: 'Sistema de diseño',
    description: 'Componentes reutilizables.',
    thumbnailUrl: '/posts/sistema-diseno.webp',
    createdAt: '2026-01-01T00:00:00.000Z',
    author: { id: 'u1', name: 'Sofía' },
    tags: [{ slug: 'react', name: 'React' }],
    likesCount: 14,
    commentsCount: 5,
    sharesCount: 8,
    likedByMe: false,
    ...overrides,
  }
}
