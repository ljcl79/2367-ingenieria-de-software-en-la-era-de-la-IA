import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from './Checkbox.tsx'

describe('Checkbox', () => {
  it('se marca al hacer clic en su etiqueta', async () => {
    render(<Checkbox label="Recordarme" />)

    await userEvent.click(screen.getByText('Recordarme'))

    expect(screen.getByRole('checkbox', { name: 'Recordarme' })).toBeChecked()
  })
})
