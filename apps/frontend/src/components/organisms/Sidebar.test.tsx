import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Sidebar } from './Sidebar.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

function renderSidebar(signedIn: boolean, onSignOut = vi.fn()) {
  return render(
    <MemoryRouter>
      <Sidebar signedIn={signedIn} onSignOut={onSignOut} />
    </MemoryRouter>,
  )
}

describe('Sidebar', () => {
  it('ofrece iniciar sesión a los invitados', async () => {
    const { container } = renderSidebar(false)

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Publicar' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('permite salir con sesión', async () => {
    const onSignOut = vi.fn()
    renderSidebar(true, onSignOut)

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(onSignOut).toHaveBeenCalledOnce()
    expect(screen.getByRole('link', { name: 'Publicar' })).toHaveAttribute('href', '/publish')
  })
})
