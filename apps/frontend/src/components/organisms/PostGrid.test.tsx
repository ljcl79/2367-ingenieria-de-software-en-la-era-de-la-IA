import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { PostGrid } from './PostGrid.tsx'
import { makePost } from '../../test/posts.ts'

function renderGrid(count: number, hasMore: boolean, onLoadMore = vi.fn()) {
  render(
    <MemoryRouter>
      <PostGrid
        posts={Array.from({ length: count }, (_, i) => makePost({ id: `p${i}` }))}
        signedIn={false}
        comments={{}}
        hasMore={hasMore}
        onLoadMore={onLoadMore}
        onToggleLike={vi.fn()}
        onShare={vi.fn()}
        onOpenComments={vi.fn()}
        onComment={vi.fn()}
      />
    </MemoryRouter>,
  )
}

describe('PostGrid', () => {
  it('muestra los posts y permite cargar más', async () => {
    const onLoadMore = vi.fn()
    renderGrid(2, true, onLoadMore)

    expect(screen.getAllByRole('article')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it('avisa cuando no hay resultados', () => {
    renderGrid(0, false)

    expect(screen.getByText('No encontramos publicaciones')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cargar más' })).not.toBeInTheDocument()
  })
})
