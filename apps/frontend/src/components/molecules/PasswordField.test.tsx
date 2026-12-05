import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PasswordField } from './PasswordField.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('PasswordField', () => {
  it('muestra y oculta la contraseña', async () => {
    render(<PasswordField label="Contraseña" />)
    const input = screen.getByLabelText('Contraseña')
    expect(input).toHaveAttribute('type', 'password')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(input).toHaveAttribute('type', 'text')

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(<PasswordField label="Contraseña" error="Ingresa tu contraseña" />)

    await expectNoA11yViolations(container)
  })

  it('mantiene el nombre del conmutador y expone su estado (4.1.2)', async () => {
    render(<PasswordField label="Contraseña" />)
    const toggle = screen.getByRole('button', { name: 'Mostrar contraseña' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(toggle)

    expect(toggle).toHaveAccessibleName('Mostrar contraseña')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })
})
