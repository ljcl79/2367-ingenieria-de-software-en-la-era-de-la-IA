import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { NotFoundPage } from './NotFoundPage.tsx'
import { expectNoA11yViolations } from '../test/axe.ts'

describe('NotFoundPage', () => {
  it('avisa y ofrece volver al login', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Página no disponible' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio de sesión' })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )

    await expectNoA11yViolations(container)
  })
})
