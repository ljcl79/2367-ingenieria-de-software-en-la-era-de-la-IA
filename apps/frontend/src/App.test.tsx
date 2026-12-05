import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.tsx'

describe('App', () => {
  it('redirige de la raíz al login', () => {
    render(<App />)

    expect(window.location.pathname).toBe('/login')
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it.each(['/register', '/forgot-password'])('permite volver al login desde %s', async (path) => {
    window.history.pushState({}, '', path)
    render(<App />)

    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio de sesión' }))

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })
})
