import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError, CONNECTION_ERROR } from '../api/client.ts'
import {
  createComment,
  likePost,
  listComments,
  listPosts,
  listTags,
  unlikePost,
  type Post,
  type Sort,
  type Tag,
} from '../api/posts.ts'
import { clearToken, getToken } from '../api/session.ts'
import { Heading } from '../components/atoms/Heading.tsx'
import type { CommentsState } from '../components/organisms/CommentsPanel.tsx'
import { FeedFilters } from '../components/organisms/FeedFilters.tsx'
import { PostGrid } from '../components/organisms/PostGrid.tsx'
import { Sidebar } from '../components/organisms/Sidebar.tsx'
import { AppLayout } from '../components/templates/AppLayout.tsx'

const SEARCH_DELAY = 300
const SESSION_EXPIRED = 'Tu sesión expiró. Inicia sesión de nuevo.'
const PANEL_ID = 'feed-panel'

type Feed = {
  /** Filtros a los que corresponde el resultado */
  key: string
  items: Post[]
  total: number
  page: number
  error?: string
}

export function FeedPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tagsParam = params.get('tags') ?? ''
  const selectedTags = tagsParam.split(',').filter(Boolean)
  const sort: Sort = params.get('sort') === 'popular' ? 'popular' : 'recent'

  const [signedIn, setSignedIn] = useState(() => getToken() !== null)
  const [search, setSearch] = useState(q)
  const [tags, setTags] = useState<Tag[]>([])
  const [feed, setFeed] = useState<Feed>()
  const [loadingMore, setLoadingMore] = useState(false)
  const [comments, setComments] = useState<Record<string, CommentsState>>({})
  const [notice, setNotice] = useState('')
  const pendingLikes = useRef(new Set<string>())

  const key = JSON.stringify([q, tagsParam, sort, signedIn])
  const currentKey = useRef(key)
  const loading = feed?.key !== key

  const setParam = useCallback(
    (name: string, value: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (value) next.set(name, value)
          else next.delete(name)
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  useEffect(() => {
    document.title = 'Feed | Code Connect'
    return () => {
      document.title = 'Code Connect'
    }
  }, [])

  // Espera a que se deje de escribir antes de buscar
  useEffect(() => {
    if (search.trim() === q) return
    const timer = setTimeout(() => setParam('q', search.trim()), SEARCH_DELAY)
    return () => clearTimeout(timer)
  }, [search, q, setParam])

  useEffect(() => {
    // Sin etiquetas el feed sigue siendo usable
    listTags().then(setTags, () => {})
  }, [])

  useEffect(() => {
    currentKey.current = key
    const filters = { q, tags: tagsParam.split(',').filter(Boolean), sort, page: 1 }
    listPosts(filters).then(
      ({ items, total }) => {
        if (currentKey.current !== key) return
        setFeed({ key, items, total, page: 1 })
        setLoadingMore(false)
      },
      () => {
        if (currentKey.current !== key) return
        setFeed({ key, items: [], total: 0, page: 1, error: CONNECTION_ERROR })
        setLoadingMore(false)
      },
    )
  }, [key, q, tagsParam, sort])

  async function loadMore() {
    if (!feed) return
    const page = feed.page + 1
    setLoadingMore(true)
    setNotice('')
    try {
      const result = await listPosts({ q, tags: selectedTags, sort, page })
      if (currentKey.current !== key) return
      setFeed((current) => {
        if (!current) return current
        // Un post nuevo desplaza las páginas: se evitan los repetidos
        const known = new Set(current.items.map((post) => post.id))
        const added = result.items.filter((post) => !known.has(post.id))
        return { ...current, items: [...current.items, ...added], total: result.total, page }
      })
    } catch {
      setNotice(CONNECTION_ERROR)
    }
    setLoadingMore(false)
  }

  function updatePost(id: string, change: (post: Post) => Post) {
    setFeed(
      (current) =>
        current && {
          ...current,
          items: current.items.map((post) => (post.id === id ? change(post) : post)),
        },
    )
  }

  function signOut(message = '') {
    clearToken()
    setSignedIn(false)
    setNotice(message)
  }

  async function toggleLike({ id, likedByMe }: Post) {
    if (!signedIn) {
      navigate('/login')
      return
    }
    if (pendingLikes.current.has(id)) return
    pendingLikes.current.add(id)

    const apply = (liked: boolean) =>
      updatePost(id, (post) =>
        post.likedByMe === liked
          ? post
          : { ...post, likedByMe: liked, likesCount: post.likesCount + (liked ? 1 : -1) },
      )
    setNotice('')
    apply(!likedByMe)
    try {
      await (likedByMe ? unlikePost(id) : likePost(id))
    } catch (cause) {
      apply(likedByMe)
      if (cause instanceof ApiError && cause.status === 401) signOut(SESSION_EXPIRED)
      else setNotice(CONNECTION_ERROR)
    } finally {
      pendingLikes.current.delete(id)
    }
  }

  async function openComments(postId: string) {
    try {
      const { items } = await listComments(postId)
      setComments((current) => ({ ...current, [postId]: { items } }))
    } catch {
      setComments((current) => ({
        ...current,
        [postId]: { error: 'No pudimos cargar los comentarios.' },
      }))
    }
  }

  async function addComment(postId: string, body: string) {
    try {
      const comment = await createComment(postId, body)
      setComments((current) => ({
        ...current,
        [postId]: { items: [...(current[postId]?.items ?? []), comment] },
      }))
      updatePost(postId, (post) => ({ ...post, commentsCount: post.commentsCount + 1 }))
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) signOut(SESSION_EXPIRED)
      throw cause
    }
  }

  async function share({ title }: Post) {
    // No hay página de detalle: el enlace abre el feed buscando el post
    const url = `${window.location.origin}/?q=${encodeURIComponent(title)}`
    setNotice('')
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        setNotice('Enlace copiado')
      }
    } catch (cause) {
      // Cancelar el diálogo de compartir no es un error
      if (!(cause instanceof Error && cause.name === 'AbortError')) {
        setNotice('No pudimos compartir el enlace')
      }
    }
  }

  function toggleTag(slug: string) {
    const next = selectedTags.includes(slug)
      ? selectedTags.filter((tag) => tag !== slug)
      : [...selectedTags, slug]
    setParam('tags', next.join(','))
  }

  function clearFilters() {
    setSearch('')
    setParams(sort === 'popular' ? { sort } : {}, { replace: true })
  }

  return (
    <AppLayout sidebar={<Sidebar signedIn={signedIn} onSignOut={() => signOut()} />}>
      <Heading className="sr-only">Feed</Heading>
      <FeedFilters
        search={search}
        tags={tags}
        selectedTags={selectedTags}
        sort={sort}
        panelId={PANEL_ID}
        onSearch={setSearch}
        onToggleTag={toggleTag}
        onClear={clearFilters}
        onSort={(value) => setParam('sort', value === 'recent' ? '' : value)}
      />
      {/* La región existe desde el inicio para que se anuncie su contenido (4.1.3) */}
      <p role="status" className="text-center text-sm text-accent empty:sr-only">
        {notice}
      </p>
      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={`tab-${sort}`}
        aria-busy={loading}
      >
        {!feed ? (
          <p className="py-8 text-center text-muted">Cargando publicaciones…</p>
        ) : feed.error ? (
          <p role="alert" className="py-8 text-center text-danger">
            {feed.error}
          </p>
        ) : (
          <PostGrid
            posts={feed.items}
            signedIn={signedIn}
            comments={comments}
            hasMore={!loading && feed.items.length < feed.total}
            loadingMore={loadingMore}
            onLoadMore={loadMore}
            onToggleLike={toggleLike}
            onShare={share}
            onOpenComments={openComments}
            onComment={addComment}
          />
        )}
      </div>
    </AppLayout>
  )
}
