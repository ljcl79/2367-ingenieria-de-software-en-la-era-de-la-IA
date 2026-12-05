import { useState, type FormEvent } from 'react'
import type { Comment } from '../../api/posts.ts'
import { Button } from '../atoms/Button.tsx'
import { Link } from '../atoms/Link.tsx'
import { Text } from '../atoms/Text.tsx'
import { AuthorBadge } from '../molecules/AuthorBadge.tsx'
import { FormField } from '../molecules/FormField.tsx'

export type CommentsState = {
  /** Ausente mientras se cargan */
  items?: Comment[]
  error?: string
}

type CommentsPanelProps = CommentsState & {
  signedIn: boolean
  /** Rechaza si el comentario no se pudo publicar */
  onSubmit: (body: string) => Promise<void>
}

export function CommentsPanel({ items, error, signedIn, onSubmit }: CommentsPanelProps) {
  const [body, setBody] = useState('')
  const [fieldError, setFieldError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!body.trim()) {
      setFieldError('Escribe un comentario')
      return
    }
    setFieldError(undefined)
    setSubmitting(true)
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch {
      setFieldError('No pudimos publicar tu comentario. Inténtalo de nuevo.')
    }
    setSubmitting(false)
  }

  return (
    <div className="flex w-full flex-col gap-4 border-t border-line pt-4">
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : !items ? (
        <p role="status" className="text-sm text-muted">
          Cargando comentarios…
        </p>
      ) : items.length === 0 ? (
        <Text className="text-sm">Todavía no hay comentarios.</Text>
      ) : (
        <ul aria-label="Comentarios" className="flex flex-col gap-3">
          {items.map((comment) => (
            <li key={comment.id} className="flex flex-col gap-1">
              <AuthorBadge name={comment.author.name} />
              <p className="pl-9 text-sm break-words text-foreground">{comment.body}</p>
            </li>
          ))}
        </ul>
      )}
      {signedIn ? (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
          <FormField
            label="Tu comentario"
            name="comment"
            maxLength={1000}
            value={body}
            error={fieldError}
            onChange={(event) => setBody(event.target.value)}
          />
          <Button type="submit" disabled={submitting}>
            Comentar
          </Button>
        </form>
      ) : (
        <p className="text-sm">
          <Link to="/login" variant="accent">
            Inicia sesión para comentar
          </Link>
        </p>
      )}
    </div>
  )
}
