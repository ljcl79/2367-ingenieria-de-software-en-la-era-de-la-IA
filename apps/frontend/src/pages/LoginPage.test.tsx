import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { LoginPage } from './LoginPage.tsx'
import { expectNoA11yViolations } from '../test/axe.ts'
import { mockHttp } from '../test/http.ts'

async function submitLogin() {
  render(
    <MemoryRouter initialEntries={['/form']}>
      <Routes>
        <Route path="/form" element={<LoginPage />} />
        <Route path="/" element={<p>Página del feed</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia@correo.com')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('LoginPage', () => {
  const serverMock = vi.fn()

  beforeEach(() => {
    mockHttp(serverMock)
  })

  afterEach(() => {
    serverMock.mockReset()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('inicia sesión, guarda el token y va al feed', async () => {
    serverMock.mockResolvedValue(Response.json({ accessToken: 'jwt' }))

    await submitLogin()

    expect(await screen.findByText('Página del feed')).toBeInTheDocument()
    expect(sessionStorage.getItem('accessToken')).toBe('jwt')
  })

  it.each([
    ['credenciales inválidas', 401, 'Correo o contraseña incorrectos'],
    ['fallo del servidor', 500, 'No pudimos conectar con el servidor. Inténtalo de nuevo.'],
  ])('avisa ante %s', async (_case, status, message) => {
    serverMock.mockResolvedValue(Response.json({ message: 'x' }, { status }))

    await submitLogin()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(sessionStorage.getItem('accessToken')).toBeNull()
  })

  it('avisa si no hay conexión', async () => {
    serverMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await submitLogin()

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
  })

  it('presenta el formulario, las redes y el enlace a registro', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'GitHub' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Google' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '¡Crea tu cuenta!' })).toHaveAttribute(
      'href',
      '/register',
    )
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await expectNoA11yViolations(container)
  })
})
