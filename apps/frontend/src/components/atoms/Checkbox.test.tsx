import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from './Checkbox.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('Checkbox', () => {
  it('se marca al hacer clic en su etiqueta', async () => {
    render(<Checkbox label="Recordarme" />)

    await userEvent.click(screen.getByText('Recordarme'))

    expect(screen.getByRole('checkbox', { name: 'Recordarme' })).toBeChecked()

    await userEvent.click(screen.getByText('Recordarme'))

    expect(screen.getByRole('checkbox', { name: 'Recordarme' })).not.toBeChecked()
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(<Checkbox label="Recordarme" />)

    await expectNoA11yViolations(container)
  })
})
