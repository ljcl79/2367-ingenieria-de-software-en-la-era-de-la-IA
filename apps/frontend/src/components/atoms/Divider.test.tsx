import { render, screen } from '@testing-library/react'
import { Divider } from './Divider.tsx'

describe('Divider', () => {
  it('muestra el texto entre dos líneas', () => {
    render(<Divider label="o continúa" />)

    expect(screen.getByText('o continúa')).toBeInTheDocument()
    expect(screen.getAllByRole('separator')).toHaveLength(2)
  })
})
