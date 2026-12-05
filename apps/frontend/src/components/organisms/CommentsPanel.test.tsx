import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { CommentsPanel } from './CommentsPanel.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

const comment = {
  id: 'c1',
  body: '¡Genial!',
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', name: 'Julio' },
}

function renderPanel(signedIn: boolean, onSubmit = vi.fn().mockResolvedValue(undefined)) {
  return render(
    <MemoryRouter>
      <CommentsPanel items={[comment]} signedIn={signedIn} onSubmit={onSubmit} />
    </MemoryRouter>,
  )
}

describe('CommentsPanel', () => {
  it('deja leer, pero no comentar, a los invitados', async () => {
    const { container } = renderPanel(false)

    expect(screen.getByText('¡Genial!')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inicia sesión para comentar' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('publica el comentario y limpia el campo', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderPanel(true, onSubmit)

    await userEvent.type(screen.getByLabelText('Tu comentario'), ' Hola ')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(onSubmit).toHaveBeenCalledWith('Hola')
    expect(screen.getByLabelText('Tu comentario')).toHaveValue('')
  })

  it('no publica un comentario vacío y avisa si falla', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('x'))
    renderPanel(true, onSubmit)
    const button = screen.getByRole('button', { name: 'Comentar' })

    await userEvent.click(button)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Escribe un comentario')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Tu comentario'), 'Hola')
    await userEvent.click(button)
    expect(await screen.findByText(/No pudimos publicar/)).toBeInTheDocument()
    expect(screen.getByLabelText('Tu comentario')).toHaveValue('Hola')
  })
})
