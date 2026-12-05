import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LoginForm } from './LoginForm.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

function setup() {
  const onSubmit = vi.fn()
  render(
    <MemoryRouter>
      <LoginForm onSubmit={onSubmit} />
    </MemoryRouter>,
  )
  return { onSubmit, submit: screen.getByRole('button', { name: 'Iniciar sesión' }) }
}

describe('LoginForm', () => {
  it('envía los datos ingresados', async () => {
    const { onSubmit, submit } = setup()

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia@correo.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.click(screen.getByLabelText('Recordarme'))
    await userEvent.click(submit)

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'sofia@correo.com',
      password: 'secret123',
      remember: true,
    })
  })

  it('no envía si faltan campos', async () => {
    const { onSubmit, submit } = setup()

    await userEvent.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingresa tu correo electrónico')).toBeInTheDocument()
    expect(screen.getByText('Ingresa tu contraseña')).toBeInTheDocument()
  })

  it('no envía con un correo inválido', async () => {
    const { onSubmit, submit } = setup()

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument()
  })

  it('deshabilita el botón mientras envía y muestra el error general', () => {
    render(
      <MemoryRouter>
        <LoginForm onSubmit={vi.fn()} submitting error="Algo falló" />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Iniciando sesión…' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Algo falló')
  })

  it('no tiene violaciones de accesibilidad WCAG AA, con y sin errores', async () => {
    const { submit } = setup()
    await expectNoA11yViolations()

    await userEvent.click(submit)
    await expectNoA11yViolations()
  })

  it('lleva el foco al primer campo inválido y anuncia su error (3.3.1, 4.1.3)', async () => {
    const { submit } = setup()

    await userEvent.click(submit)

    const input = screen.getByLabelText('Correo electrónico')
    expect(input).toHaveFocus()
    expect(input).toHaveAccessibleDescription('Ingresa tu correo electrónico')
  })

  it('indica los campos obligatorios (3.3.2)', () => {
    setup()

    for (const label of ['Correo electrónico', 'Contraseña']) {
      expect(screen.getByLabelText(label)).toBeRequired()
    }
  })
})
