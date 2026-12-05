import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LoginForm } from './LoginForm.tsx'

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

    await userEvent.type(screen.getByLabelText('Correo o usuario'), 'usuario123')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.click(screen.getByLabelText('Recordarme'))
    await userEvent.click(submit)

    expect(onSubmit).toHaveBeenCalledWith({
      identifier: 'usuario123',
      password: 'secret123',
      remember: true,
    })
  })

  it('no envía si faltan campos', async () => {
    const { onSubmit, submit } = setup()

    await userEvent.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingresa tu correo o usuario')).toBeInTheDocument()
    expect(screen.getByText('Ingresa tu contraseña')).toBeInTheDocument()
  })
})
