import { render, screen } from '@testing-library/react'
import { AuthorBadge } from './AuthorBadge.tsx'

describe('AuthorBadge', () => {
  it('muestra el nombre', () => {
    render(<AuthorBadge name="Mateo" />)

    expect(screen.getByText('Mateo')).toBeInTheDocument()
  })
})
