import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from './RegisterForm.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

function setup() {
  const onSubmit = vi.fn()
  render(<RegisterForm onSubmit={onSubmit} />)
  return { onSubmit, submit: screen.getByRole('button', { name: 'Crear cuenta' }) }
}

async function fill(email: string, password: string, confirmation: string) {
  await userEvent.type(screen.getByLabelText('Nombre completo'), 'Sofía Martínez')
  await userEvent.type(screen.getByLabelText('Correo electrónico'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirmation)
}

describe('RegisterForm', () => {
  it('envía los datos ingresados', async () => {
    const { onSubmit, submit } = setup()

    await fill('sofia@correo.com', 'secret123', 'secret123')
    await userEvent.click(submit)

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Sofía Martínez',
      email: 'sofia@correo.com',
      password: 'secret123',
    })
  })

  it('no envía si faltan campos', async () => {
    const { onSubmit, submit } = setup()

    await userEvent.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingresa tu nombre completo')).toBeInTheDocument()
    expect(screen.getByText('Ingresa tu correo electrónico')).toBeInTheDocument()
    expect(screen.getByText('Usa al menos 8 caracteres')).toBeInTheDocument()
    expect(screen.getByText('Confirma tu contraseña')).toBeInTheDocument()
  })

  it('no envía con correo inválido o contraseñas distintas', async () => {
    const { onSubmit, submit } = setup()

    await fill('sofia', 'secret123', 'secret124')
    await userEvent.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument()
  })

  it('deshabilita el botón mientras envía y muestra los errores del servidor', () => {
    render(
      <RegisterForm
        onSubmit={vi.fn()}
        submitting
        error="Algo falló"
        fieldErrors={{ email: 'Este correo ya está registrado' }}
      />,
    )

    expect(screen.getByRole('button', { name: 'Creando cuenta…' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Algo falló')
    expect(screen.getByLabelText('Correo electrónico')).toHaveAccessibleDescription(
      'Este correo ya está registrado',
    )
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

    const input = screen.getByLabelText('Nombre completo')
    expect(input).toHaveFocus()
    expect(input).toHaveAccessibleDescription('Ingresa tu nombre completo')
  })

  it('indica los campos obligatorios (3.3.2)', () => {
    setup()

    for (const label of ['Nombre completo', 'Correo electrónico', 'Contraseña', 'Confirmar contraseña']) {
      expect(screen.getByLabelText(label)).toBeRequired()
    }
  })

  it('muestra el requisito de la contraseña antes de enviar (3.3.2)', () => {
    setup()

    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(/8 caracteres/)
  })
})
