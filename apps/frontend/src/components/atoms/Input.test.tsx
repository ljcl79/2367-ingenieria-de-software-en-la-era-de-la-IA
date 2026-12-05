import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input.tsx'

describe('Input', () => {
  it('permite escribir', async () => {
    render(<Input aria-label="Nombre" />)

    await userEvent.type(screen.getByRole('textbox', { name: 'Nombre' }), 'ana')

    expect(screen.getByRole('textbox')).toHaveValue('ana')
  })

  it('se puede enfocar con el teclado aunque tenga un error', async () => {
    render(<Input aria-label="Nombre" aria-invalid />)

    await userEvent.tab()

    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus()
  })
})
