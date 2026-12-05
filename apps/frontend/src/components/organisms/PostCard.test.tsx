import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { PostCard } from './PostCard.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'
import { makePost } from '../../test/posts.ts'

function renderCard() {
  const actions = {
    onToggleLike: vi.fn(),
    onShare: vi.fn(),
    onOpenComments: vi.fn(),
    onComment: vi.fn(),
  }
  const post = makePost()
  const view = render(
    <MemoryRouter>
      <PostCard post={post} signedIn={false} comments={{ items: [] }} {...actions} />
    </MemoryRouter>,
  )
  return { ...view, ...actions, post }
}

describe('PostCard', () => {
  it('muestra el post y notifica like y compartir', async () => {
    const { onToggleLike, onShare, post } = renderCard()

    expect(screen.getByRole('heading', { level: 2, name: post.title })).toBeInTheDocument()
    expect(screen.getByText('Sofía')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '14 Me gusta' }))
    await userEvent.click(screen.getByRole('button', { name: '8 Compartir' }))

    expect(onToggleLike).toHaveBeenCalledWith(post)
    expect(onShare).toHaveBeenCalledWith(post)
  })

  it('despliega y oculta los comentarios', async () => {
    const { onOpenComments, container } = renderCard()
    const button = screen.getByRole('button', { name: '5 Comentarios' })

    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Todavía no hay comentarios.')).toBeInTheDocument()
    expect(onOpenComments).toHaveBeenCalledWith('p1')
    await expectNoA11yViolations(container)

    await userEvent.click(button)
    expect(screen.queryByText('Todavía no hay comentarios.')).not.toBeInTheDocument()
  })
})
