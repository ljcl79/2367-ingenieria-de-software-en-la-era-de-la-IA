import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { RegisterPage } from './RegisterPage.tsx'
import { expectNoA11yViolations } from '../test/axe.ts'
import { mockHttp } from '../test/http.ts'

async function submitRegister() {
  render(
    <MemoryRouter initialEntries={['/form']}>
      <Routes>
        <Route path="/form" element={<RegisterPage />} />
        <Route path="/" element={<p>Página del feed</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await userEvent.type(screen.getByLabelText('Nombre completo'), 'Sofía Martínez')
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia@correo.com')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'secret123')
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('RegisterPage', () => {
  const serverMock = vi.fn()

  beforeEach(() => {
    mockHttp(serverMock)
  })

  afterEach(() => {
    serverMock.mockReset()
    sessionStorage.clear()
  })

  it('crea la cuenta, inicia sesión y va al feed', async () => {
    serverMock
      .mockResolvedValueOnce(Response.json({ id: '1' }, { status: 201 }))
      .mockResolvedValueOnce(Response.json({ accessToken: 'jwt' }))

    await submitRegister()

    expect(await screen.findByText('Página del feed')).toBeInTheDocument()
    expect(sessionStorage.getItem('accessToken')).toBe('jwt')
  })

  it('marca el correo si ya está registrado', async () => {
    serverMock.mockResolvedValue(Response.json({ message: 'x' }, { status: 409 }))

    await submitRegister()

    expect(await screen.findByText('Este correo ya está registrado')).toBeInTheDocument()
    expect(serverMock).toHaveBeenCalledTimes(1)
  })

  it('pide iniciar sesión si la cuenta se crea pero el login falla', async () => {
    serverMock
      .mockResolvedValueOnce(Response.json({ id: '1' }, { status: 201 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await submitRegister()

    expect(
      await screen.findByText('Cuenta creada. Inicia sesión para continuar'),
    ).toBeInTheDocument()
  })

  it('avisa si no hay conexión', async () => {
    serverMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await submitRegister()

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
  })

  it('presenta el formulario, las redes y el enlace al login', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Crear cuenta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'GitHub' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Google' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '¡Inicia sesión!' })).toHaveAttribute('href', '/login')
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    )

    await expectNoA11yViolations(container)
  })
})
