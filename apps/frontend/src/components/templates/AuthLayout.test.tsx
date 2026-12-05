import { render, screen } from '@testing-library/react'
import { AuthLayout } from './AuthLayout.tsx'

describe('AuthLayout', () => {
  it('muestra el banner y el contenido', () => {
    render(
      <AuthLayout bannerSrc="/banner.png" bannerAlt="Banner">
        <p>Formulario</p>
      </AuthLayout>,
    )

    expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute('src', '/banner.png')
    expect(screen.getByRole('main')).toHaveTextContent('Formulario')
  })
})
