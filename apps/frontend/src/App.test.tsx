import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.tsx'
import { mockHttp } from './test/http.ts'

describe('App', () => {
  beforeEach(() => {
    // El feed pide datos al montarse: la respuesta no llega durante el test
    mockHttp(() => new Promise(() => {}))
  })

  it('muestra el feed en la raíz', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
  })

  it('muestra el registro en /register', () => {
    window.history.pushState({}, '', '/register')
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Crear cuenta' })).toBeInTheDocument()
  })

  it('permite volver al login desde una ruta sin página', async () => {
    window.history.pushState({}, '', '/forgot-password')
    render(<App />)

    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio de sesión' }))

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })
})
