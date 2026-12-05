import { render, screen } from '@testing-library/react'
import { Label } from './Label.tsx'

describe('Label', () => {
  it('da nombre al control asociado', () => {
    render(
      <>
        <Label htmlFor="email">Correo</Label>
        <input id="email" />
      </>,
    )

    expect(screen.getByLabelText('Correo')).toBeInTheDocument()
  })
})
