import { render, screen } from '@testing-library/react'
import { AuthLayout } from './AuthLayout.tsx'

describe('AuthLayout', () => {
  it('muestra el banner y el contenido', () => {
    render(
      <AuthLayout banner="/banner" bannerAlt="Banner">
        <p>Formulario</p>
      </AuthLayout>,
    )

    expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute(
      'srcset',
      '/banner-460.webp 460w, /banner-920.webp 920w',
    )
    expect(screen.getByRole('main')).toHaveTextContent('Formulario')
  })

  it('oculta las marcas de agua a los lectores de pantalla', () => {
    render(
      <AuthLayout banner="/banner" bannerAlt="Banner" watermarks>
        <p>Formulario</p>
      </AuthLayout>,
    )

    expect(screen.getAllByRole('img')).toHaveLength(1)
  })
})
