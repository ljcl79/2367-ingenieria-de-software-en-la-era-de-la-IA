import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Link } from './Link.tsx'

describe('Link', () => {
  it('apunta a la ruta indicada', () => {
    render(
      <MemoryRouter>
        <Link to="/register">Registro</Link>
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Registro' })).toHaveAttribute('href', '/register')
  })
})
