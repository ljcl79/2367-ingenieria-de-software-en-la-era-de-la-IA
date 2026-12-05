import { render, screen } from '@testing-library/react'
import App from './App.tsx'

describe('App', () => {
  it('redirige de la raíz al login', () => {
    render(<App />)

    expect(window.location.pathname).toBe('/login')
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })
})
