import { render, screen } from '@testing-library/react'
import { Heading } from './Heading.tsx'

describe('Heading', () => {
  it('muestra el título principal', () => {
    render(<Heading>Iniciar sesión</Heading>)

    expect(screen.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeInTheDocument()
  })
})
