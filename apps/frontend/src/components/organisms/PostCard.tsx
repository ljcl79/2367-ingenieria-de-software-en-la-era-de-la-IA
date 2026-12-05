import { useId, useState } from 'react'
import type { Post } from '../../api/posts.ts'
import { Heading } from '../atoms/Heading.tsx'
import { Icon } from '../atoms/Icon.tsx'
import { MaskIcon } from '../atoms/MaskIcon.tsx'
import { Text } from '../atoms/Text.tsx'
import { AuthorBadge } from '../molecules/AuthorBadge.tsx'
import { PostStat } from '../molecules/PostStat.tsx'
import { PostThumbnail } from '../molecules/PostThumbnail.tsx'
import { CommentsPanel, type CommentsState } from './CommentsPanel.tsx'

export type PostActions = {
  onToggleLike: (post: Post) => void
  onShare: (post: Post) => void
  onOpenComments: (postId: string) => void
  onComment: (postId: string, body: string) => Promise<void>
}

type PostCardProps = PostActions & {
  post: Post
  signedIn: boolean
  comments?: CommentsState
}

export function PostCard({ post, signedIn, comments, ...actions }: PostCardProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const titleId = `${id}-title`
  const panelId = `${id}-comments`

  function toggleComments() {
    if (!open) actions.onOpenComments(post.id)
    setOpen(!open)
  }

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="bg-field p-4">
        <PostThumbnail src={post.thumbnailUrl} title={post.title} />
      </div>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-2">
          <Heading level={2} id={titleId}>
            {post.title}
          </Heading>
          <Text className="text-sm leading-5">{post.description}</Text>
        </div>
        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="flex gap-4">
            <PostStat
              label="Me gusta"
              count={post.likesCount}
              aria-pressed={post.likedByMe}
              icon={<Icon name="heart" filled={post.likedByMe} />}
              onClick={() => actions.onToggleLike(post)}
            />
            <PostStat
              label="Compartir"
              count={post.sharesCount}
              icon={<MaskIcon src="/icons/share.svg" size={16} />}
              onClick={() => actions.onShare(post)}
            />
            <PostStat
              label="Comentarios"
              count={post.commentsCount}
              aria-expanded={open}
              aria-controls={panelId}
              icon={<MaskIcon src="/icons/comment.svg" size={16} />}
              onClick={toggleComments}
            />
          </div>
          <AuthorBadge name={post.author.name} />
        </div>
        <div id={panelId} hidden={!open}>
          {open && (
            <CommentsPanel
              {...comments}
              signedIn={signedIn}
              onSubmit={(body) => actions.onComment(post.id, body)}
            />
          )}
        </div>
      </div>
    </article>
  )
}
