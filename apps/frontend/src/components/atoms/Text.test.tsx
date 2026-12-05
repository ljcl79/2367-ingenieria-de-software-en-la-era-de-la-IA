import { render, screen } from '@testing-library/react'
import { Text } from './Text.tsx'

describe('Text', () => {
  it('muestra su contenido', () => {
    render(<Text>¡Bienvenido!</Text>)

    expect(screen.getByText('¡Bienvenido!')).toBeInTheDocument()
  })
})
