import type { Post } from '../../api/posts.ts'
import { Text } from '../atoms/Text.tsx'
import type { CommentsState } from './CommentsPanel.tsx'
import { PostCard, type PostActions } from './PostCard.tsx'

type PostGridProps = PostActions & {
  posts: Post[]
  signedIn: boolean
  comments: Record<string, CommentsState>
  hasMore: boolean
  loadingMore?: boolean
  onLoadMore: () => void
}

export function PostGrid(props: PostGridProps) {
  const { posts, signedIn, comments, hasMore, loadingMore, onLoadMore, ...actions } = props

  if (posts.length === 0) {
    return <Text className="py-8 text-center">No encontramos publicaciones</Text>
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            signedIn={signedIn}
            comments={comments[post.id]}
            {...actions}
          />
        ))}
      </div>
      {hasMore && (
        <button
          type="button"
          disabled={loadingMore}
          onClick={onLoadMore}
          className="cursor-pointer rounded-lg border border-accent px-6 py-2 text-[15px] font-semibold text-accent hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-progress disabled:opacity-60"
        >
          Cargar más
        </button>
      )}
    </div>
  )
}
